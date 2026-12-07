"use client";

import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { founders, hires, nameOf, uid } from "@/lib/calc";
import type { Person as P, StepProps } from "@/lib/types";
import { Avatar, AvatarStack, Button, Card, CardHead, Label, Person, Pill, Split, Td, Text, Th, focusDetail, rowCls } from "../ui";

export function TeamStep({ t, set }: StepProps) {
  const firstIssue = hires(t).find((h) => h.reportsTo.length > 1)?.id ?? t.people[0]?.id ?? "";
  const [sel, setSelRaw] = useState(firstIssue);
  const setSel = (id: string) => {
    setSelRaw(id);
    focusDetail();
  };
  const p = t.people.find((x) => x.id === sel) ?? t.people[0];

  const update = (id: string, patch: Partial<P>) => set((x) => ({ ...x, people: x.people.map((q) => (q.id === id ? { ...q, ...patch } : q)) }));
  const without = <V,>(rec: Record<string, V>, id: string) => Object.fromEntries(Object.entries(rec).filter(([k]) => k !== id));
  const remove = (id: string) =>
    set((x) => ({
      ...x,
      roles: without(x.roles, id),
      lead: without(x.lead, id),
      pulse: without(x.pulse, id),
      adkar: without(x.adkar, id),
      people: x.people.filter((q) => q.id !== id).map((q) => ({ ...q, reportsTo: q.reportsTo.filter((r) => r !== id) })),
      tasks: x.tasks
        .filter((k) => k.founderId !== id)
        .map((k) => ({ ...k, handTo: k.handTo === id ? "" : k.handTo, decider: k.decider === id ? k.founderId : k.decider })),
    }));
  const add = (founder: boolean) => {
    const id = uid();
    set((x) => ({
      ...x,
      people: [
        ...x.people,
        {
          id,
          name: "",
          title: founder ? "Co-founder" : "",
          start: new Date().toISOString().slice(0, 10),
          founder,
          reportsTo: founder ? [] : founders(x).slice(0, 1).map((f) => f.id),
          hours: founder ? 50 : undefined,
        },
      ],
    }));
    setSel(id);
  };

  const two = hires(t).filter((h) => h.reportsTo.length > 1);
  const noBoss = hires(t).filter((h) => h.reportsTo.length === 0);

  // A hire can report to another hire (a team lead), so draw each person's own reports under them.
  const reportsOf = (id: string) => hires(t).filter((h) => h.reportsTo.includes(id));
  const tree = (id: string, seen: string[]): ReactNode[] =>
    reportsOf(id)
      .filter((h) => !seen.includes(h.id))
      .map((h) => {
        const sub = tree(h.id, [...seen, h.id]);
        return (
          <div key={h.id}>
            <button type="button" onClick={() => setSel(h.id)} className="flex w-full items-center gap-2 text-left">
              <Avatar name={h.name} size={22} ring={h.reportsTo.length > 1 ? "bad" : undefined} />
              <span className={`truncate text-[13px] ${h.reportsTo.length > 1 ? "font-medium text-bad" : "text-muted"}`}>{h.name || "(no name)"}</span>
            </button>
            {sub.length > 0 && <div className="ml-[10px] mt-1.5 space-y-1.5 border-l border-line pl-3">{sub}</div>}
          </div>
        );
      });
  const isNew = (q: P) => q.start && Date.now() - new Date(q.start).getTime() < 1000 * 60 * 60 * 24 * 90;

  return (
    <Split
      focus={sel}
      main={
        <>
          <Card>
            <CardHead title="Org chart" meta="who reports to whom" right={two.length ? <Pill tone="bad">{two.length} with two bosses</Pill> : <Pill tone="good">One boss each</Pill>} />
            <div className="grid gap-3 sm:grid-cols-3">
              {founders(t).map((f) => {
                const team = hires(t).filter((h) => h.reportsTo.includes(f.id));
                return (
                  <div key={f.id} className="rounded-[14px] bg-surface2 p-3 ring-1 ring-line">
                    <Person name={f.name} sub={`${team.length} direct reports`} size={32} ring={team.length > 5 ? "bad" : undefined} />
                    <div className="ml-4 mt-2 space-y-1.5 border-l border-line pl-4 pt-1">
                      {tree(f.id, [])}
                      {!team.length && <p className="text-[12px] text-faint">No reports yet</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            {noBoss.length > 0 && (
              <div className="mt-3 rounded-[14px] bg-warnsoft p-3 ring-1 ring-line">
                <p className="text-[13px] font-medium text-warn">No manager yet · pick who they report to</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {noBoss.map((h) => (
                    <button key={h.id} type="button" onClick={() => setSel(h.id)} className="flex h-7 items-center gap-1.5 rounded-full bg-surface pl-1 pr-2.5 text-[12px] font-medium ring-1 ring-line">
                      <Avatar name={h.name} size={20} />
                      {h.name || "(no name)"}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card className="!px-0 !pb-1">
            <div className="px-4 sm:px-5">
              <CardHead
                title="People"
                meta={`${founders(t).length} founders · ${hires(t).length} hires`}
                right={
                  <div className="flex gap-1.5">
                    <Button variant="ghost" className="!h-8 !px-2.5" onClick={() => add(true)}>
                      <Plus size={14} /> Founder
                    </Button>
                    <Button variant="ghost" className="!h-8 !px-2.5" onClick={() => add(false)}>
                      <Plus size={14} /> Hire
                    </Button>
                  </div>
                }
              />
            </div>
            <div className="overflow-x-auto px-1 sm:px-2">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr>
                    <Th>Person</Th>
                    <Th>Reports to</Th>
                    <Th>Started</Th>
                    <Th className="text-right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {t.people.map((q) => (
                    <tr key={q.id} onClick={() => setSel(q.id)} className={rowCls(q.id === p?.id)}>
                      <Td>
                        <Person name={q.name} sub={q.title} />
                      </Td>
                      <Td>
                        {q.founder ? (
                          <span className="text-faint">—</span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <AvatarStack names={q.reportsTo.map((id) => nameOf(t, id))} />
                            <span className="truncate text-muted">{q.reportsTo.map((id) => nameOf(t, id)).join(" + ")}</span>
                          </span>
                        )}
                      </Td>
                      <Td className="num text-muted">{q.start ? new Date(q.start).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "—"}</Td>
                      <Td className="text-right">
                        {q.founder ? (
                          <Pill tone="accent">Founder</Pill>
                        ) : q.reportsTo.length > 1 ? (
                          <Pill tone="bad">Two bosses</Pill>
                        ) : q.reportsTo.length === 0 ? (
                          <Pill tone="warn">No manager</Pill>
                        ) : isNew(q) ? (
                          <Pill tone="neutral">New</Pill>
                        ) : (
                          <Pill tone="good">OK</Pill>
                        )}
                      </Td>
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
          {p && (
            <Card>
              <div className="mb-4 flex items-start justify-between">
                <Person name={p.name} sub={p.founder ? "Founder" : "Hire"} size={40} ring={p.reportsTo.length > 1 ? "bad" : undefined} />
                <button type="button" aria-label="Remove person" onClick={() => remove(p.id)} className="rounded-lg p-1.5 text-faint hover:bg-badsoft hover:text-bad">
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <Text label="Name" value={p.name} onChange={(v) => update(p.id, { name: v })} placeholder="First name" />
                  <Text label="Start date" type="date" value={p.start} onChange={(v) => update(p.id, { start: v })} />
                </div>
                <Text label="Job title" value={p.title} onChange={(v) => update(p.id, { title: v })} placeholder="e.g. Designer" />
                {p.founder && (
                  <Text
                    label="Hours worked per week (before hand-offs)"
                    type="number"
                    value={p.hours ?? ""}
                    onChange={(v) => update(p.id, { hours: v === "" ? undefined : Number(v) })}
                  />
                )}
                {!p.founder && (
                  <div>
                    <Label>Reports to</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {t.people
                        .filter((o) => o.id !== p.id)
                        .map((o) => {
                          const on = p.reportsTo.includes(o.id);
                          return (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => update(p.id, { reportsTo: on ? p.reportsTo.filter((r) => r !== o.id) : [...p.reportsTo, o.id] })}
                              className={`flex h-7 items-center gap-1.5 rounded-full pl-1 pr-2.5 text-[12px] font-medium transition ${
                                on ? "bg-key text-keyfg" : "bg-surface2 text-muted ring-1 ring-line hover:text-fg"
                              }`}
                            >
                              <Avatar name={o.name} size={20} />
                              {o.name || "(no name)"}
                            </button>
                          );
                        })}
                    </div>
                    {p.reportsTo.length > 1 && (
                      <div className="mt-3 rounded-[12px] bg-badsoft px-3 py-2.5 text-[13px] leading-snug text-bad">
                        <b>Fayol · unity of command:</b> one manager per person. Keep one:
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {p.reportsTo.map((id) => (
                            <Button key={id} className="!h-8 !px-3" onClick={() => update(p.id, { reportsTo: [id] })}>
                              Keep {nameOf(t, id)}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )}
          <Card>
            <Text label="Start-up name" value={t.company} onChange={(v) => set((x) => ({ ...x, company: v }))} placeholder="e.g. Loopa" />
          </Card>
        </>
      }
    />
  );
}
