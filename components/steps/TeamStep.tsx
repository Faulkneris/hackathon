"use client";

import { founders, hires, uid } from "@/lib/calc";
import type { Person, StepProps } from "@/lib/types";
import { Button, Card, H2, Label, NextBack, Text } from "../ui";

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
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.founder ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-600"}`}>
          {p.founder ? "Founder" : "Hire"}
        </span>
        <button type="button" className="text-xs text-rose-600" onClick={() => remove(p.id)}>
          Remove
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Text label="Name" value={p.name} onChange={(v) => update(p.id, { name: v })} placeholder="First name" />
        <Text label="Job title" value={p.title} onChange={(v) => update(p.id, { title: v })} placeholder="e.g. Designer" />
      </div>
      <Text label="Start date" type="date" value={p.start} onChange={(v) => update(p.id, { start: v })} />
      <div>
        <Label>Reports to {p.reportsTo.length > 1 && <span className="normal-case text-amber-700">· {p.reportsTo.length} bosses</span>}</Label>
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
                    on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-600"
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
        <p className="mt-2 text-sm text-slate-500">
          {founders(t).length} founders · {hires(t).length} hires · {t.people.length} people
        </p>
      </Card>

      <h3 className="px-1 text-sm font-semibold text-slate-700">Founders</h3>
      {founders(t).map(row)}
      <Button variant="ghost" className="w-full" onClick={() => add(true)}>
        + Add founder
      </Button>

      <h3 className="px-1 text-sm font-semibold text-slate-700">Hires</h3>
      {hires(t).map(row)}
      <Button variant="ghost" className="w-full" onClick={() => add(false)}>
        + Add hire
      </Button>

      <NextBack go={go} step={0} nextLabel="Structure scan" />
    </>
  );
}
