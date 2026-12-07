"use client";

import { founders, hires, uid } from "@/lib/calc";
import type { Person, StepProps } from "@/lib/types";
import { Avatar, Button, Card, H2, Label, NextBack, Tag, Text } from "../ui";

export function TeamStep({ t, set, go }: StepProps) {
  const update = (id: string, patch: Partial<Person>) =>
    set((x) => ({ ...x, people: x.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const remove = (id: string) =>
    set((x) => ({
      ...x,
      people: x.people.filter((p) => p.id !== id).map((p) => ({ ...p, reportsTo: p.reportsTo.filter((r) => r !== id) })),
      tasks: x.tasks
        .filter((k) => k.founderId !== id)
        .map((k) => ({ ...k, handTo: k.handTo === id ? "" : k.handTo, decider: k.decider === id ? k.founderId : k.decider })),
    }));

  const add = (founder: boolean) =>
    set((x) => ({
      ...x,
      people: [
        ...x.people,
        {
          id: uid(),
          name: "",
          title: founder ? "Co-founder" : "",
          start: new Date().toISOString().slice(0, 10),
          founder,
          reportsTo: founder ? [] : founders(x).slice(0, 1).map((f) => f.id),
          hours: founder ? 50 : undefined,
        },
      ],
    }));

  const row = (p: Person) => (
    <Card key={p.id} className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.founder ? "bg-brand-100 text-brand-700" : "bg-ink-100 text-ink-500"}`}>
          {p.founder ? "Founder" : "Hire"}
        </span>
        <button type="button" className="text-xs text-bad-600" onClick={() => remove(p.id)}>
          Remove
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Text label="Name" value={p.name} onChange={(v) => update(p.id, { name: v })} placeholder="First name" />
        <Text label="Job title" value={p.title} onChange={(v) => update(p.id, { title: v })} placeholder="e.g. Designer" />
      </div>
      <Text label="Start date" type="date" value={p.start} onChange={(v) => update(p.id, { start: v })} />
      <div>
        <Label>Reports to {p.reportsTo.length > 1 && <span className="normal-case text-warn-700">· {p.reportsTo.length} bosses</span>}</Label>
        <div className="flex flex-wrap gap-1.5">
          {t.people
            .filter((o) => o.id !== p.id)
            .map((o) => {
              const on = p.reportsTo.includes(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() =>
                    update(p.id, { reportsTo: on ? p.reportsTo.filter((r) => r !== o.id) : [...p.reportsTo, o.id] })
                  }
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    on ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-500"
                  }`}
                >
                  {o.name || "(no name)"}
                </button>
              );
            })}
        </div>
      </div>
    </Card>
  );

  return (
    <>
      <Card>
        <H2 sub="Who is on the team today? Add founders first, then every hire.">Your team</H2>
        <Text label="Start-up name" value={t.company} onChange={(v) => set((x) => ({ ...x, company: v }))} placeholder="e.g. Loopa" />
        <p className="mt-2 text-sm text-ink-500">
          {founders(t).length} founders · {hires(t).length} hires · {t.people.length} people
        </p>
      </Card>


      <Card>
        <div className="mb-4 flex items-center justify-between">
          <H2 sub="Who reports to whom, today.">Org chart</H2>
          {hires(t).some((h) => h.reportsTo.length > 1) && <Tag tone="bad">{hires(t).filter((h) => h.reportsTo.length > 1).length} with two bosses</Tag>}
        </div>
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {founders(t).map((f) => {
            const team = hires(t).filter((h) => h.reportsTo.includes(f.id));
            return (
              <div key={f.id} className="min-w-[150px] flex-1">
                <div className="flex items-center gap-2 rounded-xl bg-ink-50 px-2.5 py-2">
                  <Avatar name={f.name} size={30} ring={team.length > 5 ? "bad" : undefined} />
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-[13px] font-medium">{f.name || "(no name)"}</p>
                    <p className="truncate text-[11px] text-ink-400">{team.length} reports</p>
                  </div>
                </div>
                <div className="ml-[22px] mt-1 space-y-1 border-l border-ink-200 pl-3 pt-1">
                  {team.map((h) => (
                    <div key={h.id} className="flex items-center gap-2 py-0.5">
                      <Avatar name={h.name} size={22} ring={h.reportsTo.length > 1 ? "bad" : undefined} />
                      <span className="min-w-0 truncate text-[12px] text-ink-700">{h.name || "(no name)"}</span>
                    </div>
                  ))}
                  {!team.length && <p className="py-0.5 text-[12px] text-ink-400">No reports</p>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <h3 className="px-1 text-sm font-semibold text-ink-700">Founders</h3>
      {founders(t).map(row)}
      <Button variant="ghost" className="w-full" onClick={() => add(true)}>
        + Add founder
      </Button>

      <h3 className="px-1 text-sm font-semibold text-ink-700">Hires</h3>
      {hires(t).map(row)}
      <Button variant="ghost" className="w-full" onClick={() => add(false)}>
        + Add hire
      </Button>

      <NextBack go={go} step={0} nextLabel="Structure scan" />
    </>
  );
}
