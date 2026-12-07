"use client";

import { useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { founderLoad, founders, hires, isHandedOff, nameOf, uid } from "@/lib/calc";
import { FAYOL } from "@/lib/theory";
import type { FounderTask, StepProps } from "@/lib/types";
import { Avatar, Bar, Button, Card, CardHead, Person, Pill, Details, Select, Split, Td, Text, Th, focusDetail, rowCls } from "../ui";

export function StructureStep({ t, set, simple }: StepProps) {
  const [sel, setSelRaw] = useState(t.tasks.find((k) => k.hireCould && !isHandedOff(k))?.id ?? t.tasks[0]?.id ?? "");
  const setSel = (id: string) => {
    setSelRaw(id);
    focusDetail();
  };
  const k = t.tasks.find((x) => x.id === sel);
  const upd = (id: string, patch: Partial<FounderTask>) => set((x) => ({ ...x, tasks: x.tasks.map((y) => (y.id === id ? { ...y, ...patch } : y)) }));
  const hireOpts = [{ value: "", label: "— pick a hire —" }, ...hires(t).map((h) => ({ value: h.id, label: `${h.name} · ${h.title}` }))];
  const allOpts = t.people.map((p) => ({ value: p.id, label: p.name || "(no name)" }));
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

  const fullMain = (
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
                  <span className={`num block text-[length:calc(16px*var(--fs))] font-semibold ${l.overloaded ? "text-bad" : ""}`}>{l.hours} h</span>
                  {l.handedHours > 0 && (
                    <span className="num block text-[length:calc(11px*var(--fs))] text-faint line-through">{l.hours + l.handedHours} h</span>
                  )}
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
          {/* Phones: Task · h/wk · Status, with "founder → hire" under the task, so Status is never scrolled off. */}
          <table className="w-full sm:min-w-[600px]">
            <thead>
              <tr>
                <Th>Task</Th>
                <Th className="hidden sm:table-cell">Founder</Th>
                <Th className="text-right">h/wk</Th>
                <Th className="hidden sm:table-cell">Hand to</Th>
                <Th className="hidden sm:table-cell">Decides</Th>
                <Th className="text-right">Status</Th>
              </tr>
            </thead>
            <tbody>
              {t.tasks.map((x) => (
                <tr key={x.id} onClick={() => setSel(x.id)} className={rowCls(x.id === sel)}>
                  <Td className="max-w-[220px] font-medium">
                    <span className="block sm:truncate">{x.task || "(no name)"}</span>
                    <span className="block text-[length:calc(12px*var(--fs))] font-normal text-faint sm:hidden">
                      {nameOf(t, x.founderId)}
                      {x.hireCould && x.handTo ? ` → ${nameOf(t, x.handTo)}` : ""}
                    </span>
                  </Td>
                  <Td className="hidden sm:table-cell">
                    <Avatar name={nameOf(t, x.founderId)} size={22} />
                  </Td>
                  <Td className="num text-right text-muted">{x.hours}</Td>
                  <Td className="hidden sm:table-cell">
                    {x.hireCould && x.handTo ? <Person name={nameOf(t, x.handTo)} size={22} /> : <span className="text-faint">—</span>}
                  </Td>
                  <Td className="hidden sm:table-cell">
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
  );
  const fields = k && (
    <>
      <div className="grid grid-cols-[1fr_72px] gap-2">
        <Text label="Task" value={k.task} onChange={(v) => upd(k.id, { task: v })} />
        <Text label="h/week" type="number" value={k.hours} onChange={(v) => upd(k.id, { hours: Number(v) || 0 })} />
      </div>
      <Select
        label="Founder"
        value={k.founderId}
        options={founders(t).map((f) => ({ value: f.id, label: f.name }))}
        onChange={(v) => upd(k.id, { founderId: v, decider: k.decider === k.founderId ? v : k.decider })}
      />
      <label className="flex cursor-pointer items-center justify-between rounded-[12px] bg-surface2 px-3 py-2.5 ring-1 ring-line">
        <span className="text-[length:calc(13px*var(--fs))] font-medium">Could a hire do it?</span>
        <input
          type="checkbox"
          className="h-4 w-4 accent-[rgb(var(--accent))]"
          checked={k.hireCould}
          onChange={(e) =>
            // A task only a founder can do goes back to the founder to decide.
            upd(k.id, e.target.checked ? { hireCould: true } : { hireCould: false, decider: k.decider === k.handTo ? k.founderId : k.decider })
          }
        />
      </label>
    </>
  );
  const handToSelect = k?.hireCould && (
    <Select
      label="Hand to"
      value={k.handTo}
      options={hireOpts}
      onChange={(v) => upd(k.id, { handTo: v, decider: k.decider === k.handTo ? k.founderId : k.decider })}
    />
  );

  if (simple)
    return (
      <Split
        focus={sel}
        simple
        main={
          <>
            <Card>
              <CardHead title="Tasks to hand off" meta={handOff.length ? `${handOff.length} left` : "none left"} />
              {handOff.length ? (
                <ul className="space-y-2">
                  {handOff.map((x) => (
                    <li key={x.id}>
                      <button
                        type="button"
                        onClick={() => setSel(x.id)}
                        aria-pressed={x.id === sel}
                        className={`flex min-h-[56px] w-full items-center gap-3 rounded-[14px] px-4 py-2 text-left ring-1 transition ${x.id === sel ? "bg-accentsoft ring-2 ring-accent" : "bg-surface2 ring-line hover:ring-faint"}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[length:calc(15px*var(--fs))] font-medium">{x.task}</span>
                          <span className="block text-[length:calc(13px*var(--fs))] text-muted">
                            {nameOf(t, x.founderId)} · {x.hours} h/week{x.handTo ? ` → ${nameOf(t, x.handTo)}` : ""}
                          </span>
                        </span>
                        <ArrowRight size={18} className="shrink-0 text-faint" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[length:calc(15px*var(--fs))] font-medium text-good">Every task a hire could do is handed off ✓</p>
              )}
            </Card>
            <Details label="founder hours and all tasks">{fullMain}</Details>
          </>
        }
        side={
          k && (
            <Card>
              <p className="text-[length:calc(12px*var(--fs))] font-medium text-faint">Task</p>
              <p className="text-[length:calc(20px*var(--fs))] font-semibold tracking-[-0.01em]">{k.task || "(no name)"}</p>
              <p className="mt-1 text-[length:calc(14px*var(--fs))] text-muted">
                Owner now: <b className="text-fg">{nameOf(t, k.founderId)}</b> · {k.hours} h/week
              </p>
              <div className="mt-4 space-y-3">
                {handToSelect}
                <Select label="Who decides alone?" value={k.decider} options={allOpts} onChange={(v) => upd(k.id, { decider: v })} />
                {k.hireCould && !isHandedOff(k) && (
                  <Button className="w-full" disabled={!k.handTo} onClick={() => upd(k.id, { decider: k.handTo })}>
                    {k.handTo ? `Hand off to ${nameOf(t, k.handTo)} · saves ${k.hours} h` : "Pick a hire first"} <ArrowRight size={16} />
                  </Button>
                )}
                {isHandedOff(k) && (
                  <p className="rounded-[12px] bg-goodsoft px-3 py-2.5 text-[length:calc(14px*var(--fs))] font-medium text-good">
                    Handed off to {nameOf(t, k.handTo)} ✓ {nameOf(t, k.founderId)} gets {k.hours} h back.
                  </p>
                )}
                {!k.hireCould && (
                  <p className="text-[length:calc(14px*var(--fs))] text-muted">Founder only. Tick “Could a hire do it?” under more fields to hand it off.</p>
                )}
                <Details label="more fields">
                  <div className="space-y-3">
                    {fields}
                    {ready.length > 1 && (
                      <Button variant="ghost" className="w-full" onClick={handAll}>
                        Hand off all {ready.length} ready tasks
                      </Button>
                    )}
                    <Button variant="danger" className="w-full" onClick={() => set((x) => ({ ...x, tasks: x.tasks.filter((y) => y.id !== k.id) }))}>
                      <Trash2 size={15} /> Remove task
                    </Button>
                  </div>
                </Details>
              </div>
            </Card>
          )
        }
      />
    );

  return (
    <Split
      focus={sel}
      main={<>{fullMain}</>}
      side={
        <>
          {k && (
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[length:calc(12px*var(--fs))] font-medium text-faint">Selected task</p>
                <button
                  type="button"
                  aria-label="Remove task"
                  onClick={() => set((x) => ({ ...x, tasks: x.tasks.filter((y) => y.id !== k.id) }))}
                  className="-m-1.5 rounded-lg p-2.5 text-faint hover:bg-badsoft hover:text-bad"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="space-y-3">
                {fields}
                {handToSelect}
                <Select label="Who decides alone?" value={k.decider} options={allOpts} onChange={(v) => upd(k.id, { decider: v })} />
                {k.hireCould && !isHandedOff(k) && (
                  <div className="rounded-[12px] bg-warnsoft px-3 py-2.5 text-[length:calc(13px*var(--fs))] leading-snug text-warn">
                    {k.handTo ? `${nameOf(t, k.handTo)} should do it and decide it.` : "pick a hire first."}
                    {k.handTo && (
                      <Button className="mt-2.5 w-full" onClick={() => upd(k.id, { decider: k.handTo })}>
                        Hand off to {nameOf(t, k.handTo)} · saves {k.hours} h <ArrowRight size={14} />
                      </Button>
                    )}
                  </div>
                )}
                {isHandedOff(k) && (
                  <div className="rounded-[12px] bg-goodsoft px-3 py-2.5 text-[length:calc(13px*var(--fs))] leading-snug text-good">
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
