"use client";

import Link from "next/link";
import { useState } from "react";
import { addRule, ruleText } from "@/lib/rulebook";
import type { Condition, Decision } from "@/lib/types";
import { Alert, Button, Card, Choice, CopyButton, H2, Nav, Text, type StepProps } from "./ui";

type SortKey = "reversible" | "recurring" | "costHigh" | "manyPeople";

const QUESTIONS: { key: SortKey; q: string; yes: string; no: string }[] = [
  { key: "reversible", q: "Can we easily undo it?", yes: "Reversible", no: "Hard to undo" },
  { key: "recurring", q: "Does it come up again and again?", yes: "Recurring", no: "New / one-off" },
  { key: "costHigh", q: "How much does it cost?", yes: "A lot", no: "Little" },
  { key: "manyPeople", q: "How many people does it affect?", yes: "Many / all of us", no: "Few" },
];

function classify(s: Decision["sort"]): Decision["sort"]["type"] {
  const answers = [s.reversible, s.recurring, s.costHigh, s.manyPeople];
  if (answers.some((a) => a === null)) return null;
  const small = [s.reversible === true, s.recurring === true, s.costHigh === false, s.manyPeople === false].filter(Boolean)
    .length;
  return small >= 3 ? "programmed" : "nonprogrammed";
}

const CONDITIONS: { value: Condition; title: string; text: string; tool: string }[] = [
  { value: "certainty", title: "Certainty", text: "We know the options and their outcomes.", tool: "→ Decision matrix" },
  { value: "risk", title: "Risk", text: "We can estimate the probabilities.", tool: "→ Matrix + expected value" },
  {
    value: "uncertainty",
    title: "Uncertainty",
    text: "We don't know all options, risks or consequences.",
    tool: "→ Learn more first",
  },
];

export function SortStep({ d, set, go }: StepProps) {
  const s = d.sort;
  const setSort = (patch: Partial<Decision["sort"]>) =>
    set((x) => {
      const sort = { ...x.sort, ...patch };
      if (!("type" in patch)) sort.type = classify(sort);
      return { ...x, sort };
    });

  const [saved, setSaved] = useState(false);
  const rule = ruleText({ topic: s.topic, owner: s.owner, limit: Number(s.limit) || 0 });
  const programmedRecord = `📖 FairCall · Programmed decision
${rule}
No group vote needed next time.`;

  return (
    <div className="space-y-4">
      <Card>
        <H2 sub="Step 1a · Programmed vs nonprogrammed decision">What kind of decision is this?</H2>
        <div className="mb-4">
          <Text label="Decision in one line" value={d.name} onChange={(v) => set((x) => ({ ...x, name: v }))} placeholder="e.g. Which logo do we pick?" />
        </div>
        <div className="space-y-3">
          {QUESTIONS.map((q) => (
            <div key={q.key}>
              <p className="mb-1 text-sm text-slate-700">{q.q}</p>
              <Choice
                value={s[q.key]}
                onChange={(v) => setSort({ [q.key]: v } as Partial<Decision["sort"]>)}
                options={[
                  { value: true, label: q.yes },
                  { value: false, label: q.no },
                ]}
              />
            </div>
          ))}
        </div>
      </Card>

      {s.type === "programmed" && (
        <Card className="border-emerald-300">
          <Alert tone="green" title="Programmed decision: set a rule, one owner decides">
            Small and recurring. Don&apos;t argue it again: write the rule once and let one person decide.
          </Alert>
          <div className="mt-3 space-y-3">
            <Text label="Decisions about" value={s.topic} onChange={(v) => { setSaved(false); setSort({ topic: v }); }} placeholder="e.g. design tools" />
            <div className="grid grid-cols-2 gap-2">
              <Text label="Owner" value={s.owner} onChange={(v) => { setSaved(false); setSort({ owner: v }); }} placeholder="Who decides?" />
              <Text label="Limit (€)" type="number" value={s.limit} onChange={(v) => { setSaved(false); setSort({ limit: v }); }} placeholder="50" />
            </div>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs text-slate-700">{programmedRecord}</pre>
            {saved ? (
              <Alert tone="green" title="Saved to the Team Rulebook ✓">
                <Link href="/rulebook" className="font-medium underline">
                  Open the rulebook
                </Link>
              </Alert>
            ) : (
              <Button
                className="w-full"
                disabled={!s.topic.trim() || !s.owner.trim()}
                onClick={() => {
                  addRule({ topic: s.topic.trim(), owner: s.owner.trim(), limit: Number(s.limit) || 0 });
                  setSaved(true);
                }}
              >
                Save to Team Rulebook
              </Button>
            )}
            <CopyButton text={programmedRecord} />
            <button type="button" className="w-full text-sm text-slate-500 underline" onClick={() => setSort({ type: "nonprogrammed" })}>
              It&apos;s actually big — treat it as nonprogrammed
            </button>
          </div>
        </Card>
      )}

      {s.type === "nonprogrammed" && (
        <Card>
          <Alert tone="blue" title="Nonprogrammed decision">
            Big and new. Let&apos;s decide it together, on evidence.
          </Alert>
          <div className="mt-4">
            <H2 sub="Step 1b · Decision condition">How much do we know?</H2>
            <div className="space-y-2">
              {CONDITIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setSort({ condition: c.value })}
                  className={`w-full rounded-xl border p-3 text-left ${
                    s.condition === c.value ? "border-brand-600 bg-brand-50" : "border-slate-300 bg-white"
                  }`}
                >
                  <span className="block font-semibold text-slate-900">{c.title}</span>
                  <span className="block text-sm text-slate-600">{c.text}</span>
                  <span className="block text-xs font-medium text-brand-600">{c.tool}</span>
                </button>
              ))}
            </div>
            {s.condition === "uncertainty" && (
              <div className="mt-3">
                <Alert tone="amber" title="Learn more first: run a small, cheap test before committing">
                  You can still frame the options below, but decide only after the test.
                </Alert>
              </div>
            )}
          </div>
          <Nav next={() => go(1)} nextDisabled={!s.condition} />
        </Card>
      )}
    </div>
  );
}
