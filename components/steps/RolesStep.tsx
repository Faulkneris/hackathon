"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { hires, isMeasurable, nameOf, roleOf, roleText } from "@/lib/calc";
import { OKR } from "@/lib/theory";
import type { RoleCard, StepProps } from "@/lib/types";
import { AvatarStack, Card, CardHead, CopyButton, Label, Person, Pill, Select, Split, Text, focusDetail, inputCls } from "../ui";

export function RolesStep({ t, set }: StepProps) {
  const hs = hires(t);
  const badOf = (id: string) => roleOf(t, id).krs.filter((k) => k.trim() && !isMeasurable(k)).length;
  const [sel, setSel] = useState(hs.find((h) => badOf(h.id))?.id ?? hs[0]?.id ?? "");
  const h = hs.find((x) => x.id === sel) ?? hs[0];
  const upd = (id: string, patch: Partial<RoleCard>) => set((x) => ({ ...x, roles: { ...x.roles, [id]: { ...roleOf(x, id), ...patch } } }));

  if (!hs.length) return <Card>Add hires in step 1 first.</Card>;
  const r = roleOf(t, h.id);

  return (
    <Split
      focus={sel}
      main={
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          {hs.map((x) => {
            const rc = roleOf(t, x.id);
            const bad = badOf(x.id);
            const filled = rc.krs.filter((k) => k.trim()).length;
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => {
                  setSel(x.id);
                  focusDetail();
                }}
                className={`min-w-0 rounded-[18px] border bg-surface p-4 text-left transition ${x.id === h.id ? "border-accent ring-4 ring-accent/10" : "border-line hover:border-faint"}`}
              >
                {/* Wraps on narrow phones so the status pill drops below the name instead of pushing the page wider. */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <Person name={x.name} sub={x.title} />
                  {!rc.objective ? <Pill tone="warn">No goal</Pill> : bad ? <Pill tone="warn">{bad} not measurable</Pill> : <Pill tone="good">Clear</Pill>}
                </div>
                <p className="mt-3 line-clamp-2 text-[13px] font-medium leading-snug">{rc.objective || <span className="text-faint">No objective yet</span>}</p>
                <div className="mt-3 flex items-center justify-between text-[12px] text-faint">
                  <span>
                    {filled} Key Result{filled === 1 ? "" : "s"} · {rc.rhythm}
                  </span>
                  <AvatarStack names={x.reportsTo.map((id) => nameOf(t, id))} size={18} />
                </div>
              </button>
            );
          })}
        </div>
      }
      side={
        <Card>
          <div className="mb-4 flex items-start justify-between gap-2">
            <Person name={h.name} sub={`${h.title} · reports to ${h.reportsTo.map((id) => nameOf(t, id)).join(", ") || "—"}`} size={40} />
            <CopyButton text={roleText(t, h)} label="Copy" />
          </div>
          <div className="space-y-3">
            <Text label={OKR.owns} value={r.owns} onChange={(v) => upd(h.id, { owns: v })} />
            <Text label={OKR.decides} value={r.decides} onChange={(v) => upd(h.id, { decides: v })} />
            <Text label={OKR.objective} value={r.objective} onChange={(v) => upd(h.id, { objective: v })} placeholder="Where do you want to be?" />
            <div>
              <Label>Key Results · a number and a date</Label>
              <div className="space-y-2">
                {r.krs.map((k, i) => {
                  const bad = k.trim() !== "" && !isMeasurable(k);
                  return (
                    <div key={i}>
                      <div className="flex items-center gap-1.5">
                        <input
                          className={`${inputCls} ${bad ? "!border-warn" : ""}`}
                          value={k}
                          placeholder="e.g. Reply to 90% of tickets in 4 h by 31 Mar 2027"
                          onChange={(e) => upd(h.id, { krs: r.krs.map((y, j) => (j === i ? e.target.value : y)) })}
                        />
                        {r.krs.length > 1 && (
                          <button type="button" aria-label="Remove Key Result" onClick={() => upd(h.id, { krs: r.krs.filter((_, j) => j !== i) })} className="-mr-1.5 p-2.5 text-faint hover:text-bad">
                            <X size={15} />
                          </button>
                        )}
                      </div>
                      {bad && <p className="mt-1 text-[12px] font-medium text-warn">Not measurable: add a number and a date.</p>}
                    </div>
                  );
                })}
                {r.krs.length < 3 && (
                  <button type="button" onClick={() => upd(h.id, { krs: [...r.krs, ""] })} className="flex h-9 items-center gap-1 text-[13px] font-medium text-accentfg">
                    <Plus size={14} /> Key Result
                  </button>
                )}
              </div>
            </div>
            <Select label={OKR.rhythm} value={r.rhythm} onChange={(v) => upd(h.id, { rhythm: v })} options={OKR.rhythms.map((x) => ({ value: x, label: x }))} />
          </div>
        </Card>
      }
    />
  );
}
