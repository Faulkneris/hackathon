"use client";

import { hires, isMeasurable, nameOf, roleOf, roleText } from "@/lib/calc";
import { OKR } from "@/lib/theory";
import type { RoleCard, StepProps } from "@/lib/types";
import { Card, CopyButton, H2, Label, NextBack, Select, Text } from "../ui";

export function RolesStep({ t, set, go }: StepProps) {
  const upd = (id: string, patch: Partial<RoleCard>) =>
    set((x) => ({ ...x, roles: { ...x.roles, [id]: { ...roleOf(x, id), ...patch } } }));

  return (
    <>
      <Card>
        <H2 sub="One card per hire: what they own, what they decide alone, and one Objective with 2–3 measurable Key Results.">
          Role cards
        </H2>
        <p className="text-[13px] text-ink-500">
          <b>{OKR.objective}:</b> {OKR.objectiveHint} <b>{OKR.keyResult}:</b> {OKR.keyResultHint}
        </p>
      </Card>

      {hires(t).length === 0 && <Card>Add hires in step 1 first.</Card>}

      {hires(t).map((h) => {
        const r = roleOf(t, h.id);
        return (
          <Card key={h.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{h.name || "(no name)"}</p>
                <p className="text-xs text-ink-500">
                  {h.title} · reports to {h.reportsTo.map((id) => nameOf(t, id)).join(", ") || "—"}
                </p>
              </div>
              <CopyButton text={roleText(t, h)} label="Copy card" />
            </div>
            <Text label={OKR.owns} value={r.owns} onChange={(v) => upd(h.id, { owns: v })} />
            <Text label={OKR.decides} value={r.decides} onChange={(v) => upd(h.id, { decides: v })} />
            <Text label={OKR.objective} value={r.objective} onChange={(v) => upd(h.id, { objective: v })} placeholder={OKR.objectiveHint} />
            <div className="space-y-2">
              <Label>{OKR.keyResult}s</Label>
              {r.krs.map((k, i) => {
                const bad = k.trim() !== "" && !isMeasurable(k);
                return (
                  <div key={i}>
                    <div className="flex gap-2">
                      <span className="mt-2 w-8 shrink-0 text-xs font-semibold text-ink-400">KR{i + 1}</span>
                      <input
                        className={`w-full rounded-[10px] px-3 py-2 shadow-keylight text-sm outline-none ${bad ? "border-warn-500 bg-warn-50" : "border-ink-200"}`}
                        value={k}
                        placeholder="Number + date"
                        onChange={(e) => upd(h.id, { krs: r.krs.map((y, j) => (j === i ? e.target.value : y)) })}
                      />
                      {r.krs.length > 2 && (
                        <button
                          type="button"
                          className="text-xs text-bad-600"
                          onClick={() => upd(h.id, { krs: r.krs.filter((_, j) => j !== i) })}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    {bad && (
                      <p className="ml-10 mt-1 text-xs font-medium text-warn-700">
                        ⚠ {OKR.notMeasurable}: {OKR.notMeasurableExplain}
                      </p>
                    )}
                  </div>
                );
              })}
              {r.krs.length < 3 && (
                <button type="button" className="ml-10 text-xs font-medium text-brand-600" onClick={() => upd(h.id, { krs: [...r.krs, ""] })}>
                  + Add Key Result
                </button>
              )}
            </div>
            <Select
              label={OKR.rhythm}
              value={r.rhythm}
              onChange={(v) => upd(h.id, { rhythm: v })}
              options={OKR.rhythms.map((x) => ({ value: x, label: x }))}
            />
          </Card>
        );
      })}

      <NextBack go={go} step={2} nextLabel="Leadership match" />
    </>
  );
}
