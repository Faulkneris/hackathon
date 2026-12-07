"use client";

import { activeOptions, namedCriteria, namedFounders } from "@/lib/calc";
import { uid } from "@/lib/example";
import type { Option } from "@/lib/types";
import { Alert, Button, Card, H2, Label, Nav, Text, inputCls, type StepProps } from "./ui";

function RemoveBtn({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label="Remove"
      disabled={disabled}
      onClick={onClick}
      className="shrink-0 rounded-lg px-2 text-lg text-slate-400 hover:text-rose-600 disabled:opacity-30"
    >
      ×
    </button>
  );
}

const FILTERS: { key: keyof Pick<Option, "feasible" | "affordable" | "satisfactory">; label: string }[] = [
  { key: "feasible", label: "Feasible" },
  { key: "affordable", label: "Affordable" },
  { key: "satisfactory", label: "Satisfactory" },
];

export function FrameStep({ d, set, go }: StepProps) {
  const founders = namedFounders(d);
  const criteria = namedCriteria(d);
  const named = d.options.filter((o) => o.name.trim());
  const active = activeOptions(d);
  const ok = d.name.trim() && founders.length >= 2 && criteria.length >= 3 && active.length >= 2;

  return (
    <div className="space-y-4">
      <Card>
        <H2 sub="Rational model · Step 1: recognise and define the decision">Frame the decision</H2>
        <div className="space-y-3">
          <Text label="Decision name" value={d.name} onChange={(v) => set((x) => ({ ...x, name: v }))} />
          <div>
            <Label>Founders (2–4)</Label>
            <div className="space-y-2">
              {d.founders.map((f, i) => (
                <div key={f.id} className="flex gap-2">
                  <input
                    className={inputCls}
                    value={f.name}
                    placeholder={`Founder ${i + 1}`}
                    onChange={(e) =>
                      set((x) => ({ ...x, founders: x.founders.map((y) => (y.id === f.id ? { ...y, name: e.target.value } : y)) }))
                    }
                  />
                  <RemoveBtn
                    disabled={d.founders.length <= 2}
                    onClick={() => set((x) => ({ ...x, founders: x.founders.filter((y) => y.id !== f.id) }))}
                  />
                </div>
              ))}
              {d.founders.length < 4 && (
                <Button variant="ghost" onClick={() => set((x) => ({ ...x, founders: [...x.founders, { id: uid("f"), name: "" }] }))}>
                  + Add founder
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <H2 sub="Rational model · Step 2: what matters to us? (3–5 criteria)">Criteria</H2>
        <div className="space-y-2">
          {d.criteria.map((c, i) => (
            <div key={c.id} className="flex gap-2">
              <input
                className={inputCls}
                value={c.name}
                placeholder={`Criterion ${i + 1}, e.g. Cost`}
                onChange={(e) =>
                  set((x) => ({ ...x, criteria: x.criteria.map((y) => (y.id === c.id ? { ...y, name: e.target.value } : y)) }))
                }
              />
              <RemoveBtn
                disabled={d.criteria.length <= 3}
                onClick={() => set((x) => ({ ...x, criteria: x.criteria.filter((y) => y.id !== c.id) }))}
              />
            </div>
          ))}
          {d.criteria.length < 5 && (
            <Button variant="ghost" onClick={() => set((x) => ({ ...x, criteria: [...x.criteria, { id: uid("c"), name: "" }] }))}>
              + Add criterion
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <H2 sub="Rational model · Steps 3–4: identify and evaluate alternatives">Options</H2>
        <p className="mb-3 text-sm text-slate-600">
          Tick each filter. An option that is not feasible, affordable <em>and</em> satisfactory drops out.
        </p>
        <div className="space-y-3">
          {d.options.map((o, i) => {
            const out = o.name.trim() && !(o.feasible && o.affordable && o.satisfactory);
            return (
              <div key={o.id} className={`rounded-xl border p-3 ${out ? "border-slate-200 bg-slate-50 opacity-70" : "border-slate-200"}`}>
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    value={o.name}
                    placeholder={`Option ${i + 1}`}
                    onChange={(e) =>
                      set((x) => ({ ...x, options: x.options.map((y) => (y.id === o.id ? { ...y, name: e.target.value } : y)) }))
                    }
                  />
                  <RemoveBtn onClick={() => set((x) => ({ ...x, options: x.options.filter((y) => y.id !== o.id) }))} />
                </div>
                <div className="mt-2 flex flex-wrap gap-3">
                  {FILTERS.map((f) => (
                    <label key={f.key} className="flex items-center gap-1.5 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-brand-600"
                        checked={o[f.key]}
                        onChange={(e) =>
                          set((x) => ({
                            ...x,
                            options: x.options.map((y) => (y.id === o.id ? { ...y, [f.key]: e.target.checked } : y)),
                          }))
                        }
                      />
                      {f.label}
                    </label>
                  ))}
                </div>
                {out && <p className="mt-1 text-xs font-medium text-rose-600">Drops out</p>}
              </div>
            );
          })}
          <Button
            variant="ghost"
            onClick={() =>
              set((x) => ({
                ...x,
                options: [...x.options, { id: uid("o"), name: "", feasible: true, affordable: true, satisfactory: true }],
              }))
            }
          >
            + Add option
          </Button>
          {named.length < 3 && (
            <Alert tone="amber" title="Narrow framing: add alternatives">
              Fewer than 3 options means you may be choosing between “yes” and “no” instead of the best idea.
            </Alert>
          )}
          {named.length >= 3 && active.length < 3 && (
            <Alert tone="amber" title="Only a few options pass the filter">
              {active.length} option{active.length === 1 ? "" : "s"} left. Consider adding another alternative.
            </Alert>
          )}
        </div>
      </Card>

      {!ok && (
        <p className="text-center text-xs text-slate-500">
          Needs a name, 2+ founders, 3+ criteria and 2+ options that pass the filter.
        </p>
      )}
      <Nav back={() => go(0)} next={() => go(2)} nextDisabled={!ok} />
    </div>
  );
}
