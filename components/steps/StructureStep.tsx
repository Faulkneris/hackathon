"use client";

import { authorityGaps, founderLoad, founders, hires, multiBoss, nameOf, uid } from "@/lib/calc";
import { FAYOL } from "@/lib/theory";
import type { FounderTask, StepProps } from "@/lib/types";
import { Button, Card, H2, Label, NextBack, Select, Text, Warn } from "../ui";

export function StructureStep({ t, set, go }: StepProps) {
  const upd = (id: string, patch: Partial<FounderTask>) =>
    set((x) => ({ ...x, tasks: x.tasks.map((k) => (k.id === id ? { ...k, ...patch } : k)) }));
  const hireOpts = [{ value: "", label: "— pick a hire —" }, ...hires(t).map((h) => ({ value: h.id, label: `${h.name} (${h.title})` }))];
  const allOpts = t.people.map((p) => ({ value: p.id, label: p.name || "(no name)" }));
  const gaps = authorityGaps(t);
  const bosses = multiBoss(t);

  return (
    <>
      <Card>
        <H2 sub="Founders list the tasks they still do every week. Fayol's principles show where the structure breaks.">
          What do founders still do?
        </H2>
        <ul className="space-y-1 text-[13px] text-slate-600">
          <li>
            <b>{FAYOL.divisionOfWork.principle}:</b> {FAYOL.divisionOfWork.explain}
          </li>
          <li>
            <b>{FAYOL.authority.principle}:</b> {FAYOL.authority.explain}
          </li>
          <li>
            <b>{FAYOL.unityOfCommand.principle}:</b> {FAYOL.unityOfCommand.explain}
          </li>
        </ul>
      </Card>

      {founders(t).map((f) => {
        const l = founderLoad(t, f);
        return (
          <Card key={f.id} className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="font-semibold">{f.name || "(no name)"}</p>
                <p className="text-xs text-slate-500">
                  {f.title} · tasks listed: {l.taskHours} h
                </p>
              </div>
              <Text
                className="w-28"
                label="Hours/week"
                type="number"
                value={f.hours ?? ""}
                onChange={(v) =>
                  set((x) => ({ ...x, people: x.people.map((p) => (p.id === f.id ? { ...p, hours: v === "" ? undefined : Number(v) } : p)) }))
                }
              />
            </div>

            {l.tasks.map((k) => (
              <div key={k.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
                <div className="flex gap-2">
                  <Text className="flex-1" label="Task" value={k.task} onChange={(v) => upd(k.id, { task: v })} />
                  <Text className="w-20" label="h/week" type="number" value={k.hours} onChange={(v) => upd(k.id, { hours: Number(v) || 0 })} />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-brand-600"
                    checked={k.hireCould}
                    onChange={(e) => upd(k.id, { hireCould: e.target.checked })}
                  />
                  Could a hire do it?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {k.hireCould ? (
                    <Select label="Hand to" value={k.handTo} options={hireOpts} onChange={(v) => upd(k.id, { handTo: v })} />
                  ) : (
                    <div />
                  )}
                  <Select label="Who decides alone?" value={k.decider} options={allOpts} onChange={(v) => upd(k.id, { decider: v })} />
                </div>
                {k.hireCould && k.handTo && k.decider !== k.handTo && (
                  <Warn tone="rose" title={FAYOL.authority.title}>
                    {nameOf(t, k.handTo)} is responsible, but {nameOf(t, k.decider)} decides.
                  </Warn>
                )}
                <button
                  type="button"
                  className="text-xs text-rose-600"
                  onClick={() => set((x) => ({ ...x, tasks: x.tasks.filter((y) => y.id !== k.id) }))}
                >
                  Remove task
                </button>
              </div>
            ))}
            <Button
              variant="ghost"
              className="w-full"
              onClick={() =>
                set((x) => ({
                  ...x,
                  tasks: [...x.tasks, { id: uid(), founderId: f.id, task: "", hours: 2, hireCould: false, handTo: "", decider: f.id }],
                }))
              }
            >
              + Add task
            </Button>
          </Card>
        );
      })}

      <Card className="space-y-3">
        <H2>Warnings</H2>

        <Label>{FAYOL.divisionOfWork.principle}</Label>
        {founders(t).map((f) => {
          const l = founderLoad(t, f);
          if (!l.flagged) return null;
          return (
            <Warn key={f.id} title={`${FAYOL.divisionOfWork.title}: ${f.name}`}>
              {l.overloaded && (
                <p>
                  Works {l.hours} h/week (limit {FAYOL.founderHoursLimit}).
                </p>
              )}
              {l.handOff.length > 0 && (
                <>
                  <p>
                    Holds {l.handOff.length} task{l.handOff.length > 1 ? "s" : ""} a hire could do (
                    {l.handOff.reduce((s, x) => s + x.hours, 0)} h/week):
                  </p>
                  <ul className="mt-1 list-disc pl-5">
                    {l.handOff.map((x) => (
                      <li key={x.id}>
                        {x.task} → <b>{x.handTo ? nameOf(t, x.handTo) : "pick a hire"}</b>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Warn>
          );
        })}
        {!founders(t).some((f) => founderLoad(t, f).flagged) && <Warn tone="green" title="Work is divided well" />}

        <Label>{FAYOL.authority.principle}</Label>
        {gaps.length ? (
          <Warn tone="rose" title={`${FAYOL.authority.title} (${gaps.length})`}>
            <ul className="list-disc pl-5">
              {gaps.map((x) => (
                <li key={x.id}>
                  {x.task}: {nameOf(t, x.handTo)} does it, {nameOf(t, x.decider)} decides
                </li>
              ))}
            </ul>
          </Warn>
        ) : (
          <Warn tone="green" title="Whoever does the task may decide on it" />
        )}

        <Label>{FAYOL.unityOfCommand.principle}</Label>
        {bosses.length ? (
          bosses.map((h) => (
            <Warn key={h.id} tone="rose" title={`${FAYOL.unityOfCommand.title}: ${h.name}`}>
              Reports to {h.reportsTo.map((id) => nameOf(t, id)).join(" and ")}. Pick one manager.
            </Warn>
          ))
        ) : (
          <Warn tone="green" title="Everyone has one boss" />
        )}
      </Card>

      <NextBack go={go} step={1} nextLabel="Role cards" />
    </>
  );
}
