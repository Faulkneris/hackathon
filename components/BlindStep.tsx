"use client";

import { useState } from "react";
import { activeOptions, namedCriteria, namedFounders, weightSum } from "@/lib/calc";
import { noShortcuts } from "@/lib/example";
import type { Ballot, Decision, Shortcuts } from "@/lib/types";
import { Alert, Button, Card, H2, Label, Nav, Text, inputCls, type StepProps } from "./ui";

export const SHORTCUT_LABELS: Record<keyof Shortcuts, string> = {
  familiar: "The familiar option",
  anchor: "The first number said",
  majority: "The majority view",
  gut: "Gut under time pressure",
};

function emptyBallot(d: Decision): Ballot {
  const crit = namedCriteria(d);
  const opts = activeOptions(d);
  const b: Ballot = {
    weights: {},
    scores: {},
    evidence: {},
    prob: {},
    strong: {},
    weak: {},
    budget: 0,
    deadline: "",
    shortcuts: noShortcuts(),
  };
  const even = Math.floor(100 / crit.length);
  crit.forEach((c, i) => (b.weights[c.id] = i === 0 ? 100 - even * (crit.length - 1) : even));
  opts.forEach((o) => {
    b.scores[o.id] = {};
    crit.forEach((c) => (b.scores[o.id][c.id] = 3));
    b.evidence[o.id] = "";
    b.prob[o.id] = 50;
    b.strong[o.id] = 0;
    b.weak[o.id] = 0;
  });
  return b;
}

/** Make sure a saved ballot covers the current criteria/options. */
function complete(d: Decision, saved: Ballot | undefined): Ballot {
  const base = emptyBallot(d);
  if (!saved) return base;
  return {
    weights: { ...base.weights, ...saved.weights },
    scores: Object.fromEntries(Object.keys(base.scores).map((o) => [o, { ...base.scores[o], ...(saved.scores[o] ?? {}) }])),
    evidence: { ...base.evidence, ...saved.evidence },
    prob: { ...base.prob, ...saved.prob },
    strong: { ...base.strong, ...saved.strong },
    weak: { ...base.weak, ...saved.weak },
    budget: saved.budget ?? base.budget,
    deadline: saved.deadline ?? base.deadline,
    shortcuts: { ...base.shortcuts, ...(saved.shortcuts ?? {}) },
  };
}

export function BlindStep({ d, set, go }: StepProps) {
  const founders = namedFounders(d);
  const crit = namedCriteria(d);
  const opts = activeOptions(d);
  const risk = d.sort.condition === "risk";
  const [current, setCurrent] = useState<string | null>(null);
  const [mode, setMode] = useState<"list" | "handoff" | "form">("list");
  const [draft, setDraft] = useState<Ballot | null>(null);

  const done = founders.filter((f) => d.ballots[f.id]);
  const allDone = done.length === founders.length;
  const who = founders.find((f) => f.id === current);

  if (mode === "handoff" && who) {
    return (
      <Card className="py-10 text-center">
        <p className="text-5xl">📱</p>
        <H2 sub="Nobody else should look at the screen.">Pass the phone to {who.name}</H2>
        <Button
          className="w-full"
          onClick={() => {
            setDraft(complete(d, d.ballots[who.id]));
            setMode("form");
          }}
        >
          I&apos;m {who.name} — start
        </Button>
        <button type="button" className="mt-3 text-sm text-slate-500 underline" onClick={() => setMode("list")}>
          Cancel
        </button>
      </Card>
    );
  }

  if (mode === "form" && who && draft) {
    const sum = weightSum(draft, crit);
    const upd = (fn: (b: Ballot) => Ballot) => setDraft((b) => (b ? fn(b) : b));
    return (
      <div className="space-y-4">
        <Alert tone="blue" title={`${who.name}, your private answers`}>
          Earlier answers are hidden. Be honest: nobody sees this until the reveal.
        </Alert>

        <Card>
          <H2 sub="How much does each criterion matter to you? Total must be 100%.">Your weights</H2>
          <div className="space-y-3">
            {crit.map((c) => (
              <div key={c.id}>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-semibold tabular-nums">{draft.weights[c.id] ?? 0}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  className="w-full accent-brand-600"
                  value={draft.weights[c.id] ?? 0}
                  onChange={(e) => upd((b) => ({ ...b, weights: { ...b.weights, [c.id]: Number(e.target.value) } }))}
                />
              </div>
            ))}
            <p className={`text-sm font-semibold ${sum === 100 ? "text-emerald-600" : "text-rose-600"}`}>
              Total: {sum}% {sum === 100 ? "✓" : "(must be 100%)"}
            </p>
          </div>
        </Card>

        {opts.map((o) => (
          <Card key={o.id}>
            <H2 sub="Score 1 (bad) to 5 (great) on each criterion">{o.name}</H2>
            <div className="space-y-3">
              {crit.map((c) => (
                <div key={c.id}>
                  <p className="mb-1 text-sm text-slate-700">{c.name}</p>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() =>
                          upd((b) => ({ ...b, scores: { ...b.scores, [o.id]: { ...b.scores[o.id], [c.id]: n } } }))
                        }
                        className={`h-10 flex-1 rounded-lg border text-sm font-semibold ${
                          draft.scores[o.id]?.[c.id] === n
                            ? "border-brand-600 bg-brand-600 text-white"
                            : "border-slate-300 bg-white text-slate-600"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <label className="block">
                <Label>One line of evidence</Label>
                <input
                  className={inputCls}
                  value={draft.evidence[o.id] ?? ""}
                  placeholder="A fact, number or source — not just an opinion"
                  onChange={(e) => upd((b) => ({ ...b, evidence: { ...b.evidence, [o.id]: e.target.value } }))}
                />
              </label>
              {risk && (
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["prob", "Chance strong (%)"],
                      ["strong", "If strong (€)"],
                      ["weak", "If weak (€)"],
                    ] as const
                  ).map(([k, label]) => (
                    <label key={k} className="block">
                      <span className="mb-1 block text-[11px] font-medium text-slate-500">{label}</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        className={inputCls}
                        value={draft[k][o.id] ?? 0}
                        min={k === "prob" ? 0 : undefined}
                        max={k === "prob" ? 100 : undefined}
                        onChange={(e) => {
                          let v = Number(e.target.value) || 0;
                          if (k === "prob") v = Math.max(0, Math.min(100, v));
                          upd((b) => ({ ...b, [k]: { ...b[k], [o.id]: v } }));
                        }}
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          </Card>
        ))}

        <Card>
          <H2 sub="Lens: constraints · your own view, not the group's">What limits us?</H2>
          <div className="grid grid-cols-2 gap-2">
            <Text
              label="Budget (€)"
              type="number"
              value={draft.budget || ""}
              placeholder="e.g. 10000"
              onChange={(v) => upd((b) => ({ ...b, budget: Number(v) || 0 }))}
            />
            <Text label="Deadline" type="date" value={draft.deadline} onChange={(v) => upd((b) => ({ ...b, deadline: v }))} />
          </div>
        </Card>

        <Card>
          <H2 sub="Lens: patterns · be honest, nobody sees this until the diagnosis">Which shortcut might you be using?</H2>
          <div className="space-y-2">
            {(Object.keys(SHORTCUT_LABELS) as (keyof Shortcuts)[]).map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-brand-600"
                  checked={draft.shortcuts[k]}
                  onChange={(e) => upd((b) => ({ ...b, shortcuts: { ...b.shortcuts, [k]: e.target.checked } }))}
                />
                {SHORTCUT_LABELS[k]}
              </label>
            ))}
          </div>
        </Card>

        <Button
          className="w-full"
          disabled={sum !== 100}
          onClick={() => {
            set((x) => ({ ...x, ballots: { ...x.ballots, [who.id]: draft }, revealed: false }));
            setDraft(null);
            setCurrent(null);
            setMode("list");
          }}
        >
          Save & hide my answers
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <H2 sub="Nominal group technique: everyone answers alone first, so nobody anchors the others.">Blind round</H2>
        {d.sort.condition === "uncertainty" && (
          <div className="mb-3">
            <Alert tone="amber" title="Condition: uncertainty">
              Scores are guesses until you run a small test. Treat this round as a first look.
            </Alert>
          </div>
        )}
        <ul className="space-y-2">
          {founders.map((f) => {
            const has = !!d.ballots[f.id];
            return (
              <li key={f.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                <span className="font-medium text-slate-800">
                  {has ? "✅" : "⏳"} {f.name}
                </span>
                <Button
                  variant={has ? "ghost" : "primary"}
                  onClick={() => {
                    setCurrent(f.id);
                    setMode("handoff");
                  }}
                >
                  {has ? "Redo" : "My turn"}
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-slate-500">
          {done.length} of {founders.length} done. {risk && "Condition is Risk, so you'll also estimate outcomes."}
        </p>
      </Card>
      <Nav back={() => go(2)} next={() => go(4)} nextDisabled={!allDone} nextLabel={allDone ? "Go to reveal" : "Waiting for everyone"} />
    </div>
  );
}
