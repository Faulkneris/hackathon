"use client";

import { activeOptions, euro, namedFounders, results } from "@/lib/calc";
import type { Decision, FactCheck } from "@/lib/types";
import { Alert, Area, Button, Card, Choice, CopyButton, H2, Label, Nav, Text, inputCls, type StepProps } from "./ui";

export function recordText(d: Decision): string {
  const R = d.record;
  const chosen = activeOptions(d).find((o) => o.id === R.chosen);
  const res = results(d).find((r) => r.option.id === R.chosen);
  const lines = [
    `✅ FairCall decision: ${d.name}`,
    `Founders: ${namedFounders(d).map((f) => f.name).join(", ")}`,
    `Chosen: ${chosen?.name ?? "(not chosen)"}${res ? ` (score ${res.score.toFixed(2)}/5${d.sort.condition === "risk" ? `, EV ${euro(res.ev)}` : ""})` : ""}`,
    `Why: ${R.why || "-"}`,
    `Facts to check:`,
    ...(R.facts.length ? R.facts.map((f) => `• ${f.text} → ${f.owner || "?"} by ${f.date || "?"}`) : ["• none"]),
    `Stop rule: We stop if ${R.stopIf || "…"} by ${R.stopBy || "…"}.`,
    `Review date: ${R.review || "-"}`,
  ];
  return lines.join("\n");
}

export function RecordStep({ d, set, go }: StepProps) {
  const R = d.record;
  const setR = (patch: Partial<Decision["record"]>) => set((x) => ({ ...x, record: { ...x.record, ...patch } }));
  const setFact = (i: number, patch: Partial<FactCheck>) =>
    setR({ facts: R.facts.map((f, j) => (j === i ? { ...f, ...patch } : f)) });
  const opts = activeOptions(d);
  const text = recordText(d);

  return (
    <div className="space-y-4">
      <Card>
        <H2 sub="Rational model · Steps 5–6: select, implement, follow up">Decision record</H2>
        <div className="space-y-3">
          <label className="block">
            <Label>Chosen option</Label>
            <select className={inputCls} value={R.chosen} onChange={(e) => setR({ chosen: e.target.value })}>
              <option value="">Choose…</option>
              {opts.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <Area label="Why" value={R.why} onChange={(v) => setR({ why: v })} placeholder="The evidence that decided it" />

          <div>
            <Label>Facts to check (owner + date)</Label>
            <div className="space-y-2">
              {R.facts.map((f, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-2">
                  <div className="flex gap-2">
                    <input className={inputCls} value={f.text} placeholder="Fact to check" onChange={(e) => setFact(i, { text: e.target.value })} />
                    <button
                      type="button"
                      aria-label="Remove"
                      className="px-2 text-lg text-slate-400 hover:text-rose-600"
                      onClick={() => setR({ facts: R.facts.filter((_, j) => j !== i) })}
                    >
                      ×
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input className={inputCls} value={f.owner} placeholder="Owner" onChange={(e) => setFact(i, { owner: e.target.value })} />
                    <input type="date" className={inputCls} value={f.date} onChange={(e) => setFact(i, { date: e.target.value })} />
                  </div>
                </div>
              ))}
              <Button variant="ghost" onClick={() => setR({ facts: [...R.facts, { text: "", owner: "", date: "" }] })}>
                + Add fact to check
              </Button>
            </div>
          </div>

          <div>
            <Label>Stop rule</Label>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
              <span>We stop if</span>
              <input className={`${inputCls} flex-1`} value={R.stopIf} placeholder="e.g. no working prototype" onChange={(e) => setR({ stopIf: e.target.value })} />
              <span>by</span>
              <input type="date" className={`${inputCls} w-auto`} value={R.stopBy} onChange={(e) => setR({ stopBy: e.target.value })} />
            </div>
          </div>
          <Text label="Review date" type="date" value={R.review} onChange={(v) => setR({ review: v })} />
        </div>
      </Card>

      <Card>
        <H2 sub="Paste this in your group chat">Preview</H2>
        <pre className="mb-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs text-slate-700">{text}</pre>
        <CopyButton text={text} />
      </Card>

      <Card>
        <H2 sub="Use it on the review date, or whenever things go off track">Second-chance meeting</H2>
        <p className="mb-2 text-sm font-medium text-slate-800">Knowing what we know today, would we start this now?</p>
        <Choice
          value={R.secondChance}
          onChange={(v) => setR({ secondChance: v })}
          options={[
            { value: true, label: "Yes" },
            { value: false, label: "No" },
          ]}
        />
        {R.secondChance === false && (
          <div className="mt-3">
            <Alert tone="rose" title="Escalation of commitment">
              Money already spent is a sunk cost. Don&apos;t keep going just because you already invested — use your stop rule.
            </Alert>
          </div>
        )}
        {R.secondChance === true && (
          <div className="mt-3">
            <Alert tone="green" title="Keep going">
              The decision still holds. Check again on {R.review || "the review date"}.
            </Alert>
          </div>
        )}
      </Card>

      <Nav back={() => go(4)} />
    </div>
  );
}
