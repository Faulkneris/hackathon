"use client";

import { activeOptions } from "@/lib/calc";
import type { Decision } from "@/lib/types";
import { Alert, Area, Card, Choice, H2, Label, Nav, Text, inputCls, type StepProps } from "./ui";

type PatternKey = keyof Decision["lenses"]["patterns"];

const PATTERNS: { key: PatternKey; label: string; warn: string; term: string }[] = [
  {
    key: "familiar",
    label: "We lean to the familiar option",
    term: "Familiarity / availability",
    warn: "What we know feels safer, not because it is better. Score it with the same evidence as the others.",
  },
  {
    key: "anchor",
    label: "We stuck to the first number someone said",
    term: "Anchoring",
    warn: "The first number became the reference point. Look up a second, independent number.",
  },
  {
    key: "majority",
    label: "We follow the majority view",
    term: "Majority / conformity",
    warn: "Two voices early in the chat can silence the third. The blind round will hide everyone's answers.",
  },
  {
    key: "gut",
    label: "We go with our gut under time pressure",
    term: "Intuition under pressure",
    warn: "Gut feeling is useful for familiar problems, risky for new ones. Is the deadline real or felt?",
  },
];

export function LensesStep({ d, set, go }: StepProps) {
  const L = d.lenses;
  const setL = (patch: Partial<Decision["lenses"]>) => set((x) => ({ ...x, lenses: { ...x.lenses, ...patch } }));
  const opts = activeOptions(d);
  const leading = opts.find((o) => o.id === L.leadingOption) ?? opts[0];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Look at the decision through four lenses before anyone scores.</p>

      <Card>
        <H2 sub="Lens 1 · Information">What do we know?</H2>
        <div className="space-y-3">
          <Area label="Known facts" value={L.facts} onChange={(v) => setL({ facts: v })} placeholder="One fact per line, with a source" />
          <Area label="Unknowns to check" value={L.unknowns} onChange={(v) => setL({ unknowns: v })} placeholder="What would change our mind?" />
        </div>
      </Card>

      <Card>
        <H2 sub="Lens 2 · Constraints (bounded rationality)">What limits us?</H2>
        <div className="space-y-3">
          <Text label="Deadline" value={L.deadline} onChange={(v) => setL({ deadline: v })} placeholder="When must we decide?" />
          <Text label="Budget" value={L.budget} onChange={(v) => setL({ budget: v })} placeholder="How much can we spend?" />
          <Text label="People available" value={L.people} onChange={(v) => setL({ people: v })} placeholder="Who has time for this?" />
        </div>
      </Card>

      <Card>
        <H2 sub="Lens 3 · Patterns (heuristics and biases)">How do we simplify?</H2>
        <div className="space-y-2">
          {PATTERNS.map((p) => (
            <div key={p.key}>
              <label className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-brand-600"
                  checked={L.patterns[p.key]}
                  onChange={(e) => setL({ patterns: { ...L.patterns, [p.key]: e.target.checked } })}
                />
                {p.label}
              </label>
              {L.patterns[p.key] && (
                <div className="mt-2">
                  <Alert tone="amber" title={`Watch out: ${p.term}`}>
                    {p.warn}
                  </Alert>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <H2 sub="Lens 4 · Framing">How is it presented?</H2>
        <label className="mb-3 block">
          <Label>Option leading in the chat right now</Label>
          <select className={inputCls} value={leading?.id ?? ""} onChange={(e) => setL({ leadingOption: e.target.value, stillWins: null })}>
            {opts.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <div className="space-y-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <Text
              label="Worded as a gain"
              value={L.gainText}
              onChange={(v) => setL({ gainText: v })}
              placeholder={`If we choose ${leading?.name ?? "it"}, we gain …`}
            />
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
            <Text
              label="Worded as a loss"
              value={L.lossText}
              onChange={(v) => setL({ lossText: v })}
              placeholder={`If we choose ${leading?.name ?? "it"}, we risk losing …`}
            />
          </div>
          <p className="text-sm font-medium text-slate-800">Read both. Does it still win?</p>
          <Choice
            value={L.stillWins}
            onChange={(v) => setL({ stillWins: v })}
            options={[
              { value: true, label: "Yes, still wins" },
              { value: false, label: "Not so sure now" },
            ]}
          />
          {L.stillWins === false && (
            <Alert tone="amber" title="Framing effect">
              Your preference changed with the wording, not the facts. Let the blind round and the evidence decide.
            </Alert>
          )}
          {L.stillWins === true && (
            <Alert tone="green" title="Robust to framing">
              The preference holds either way. Still, test it in the blind round.
            </Alert>
          )}
        </div>
      </Card>

      <Nav back={() => go(1)} next={() => go(3)} nextLabel="Start blind round" />
    </div>
  );
}
