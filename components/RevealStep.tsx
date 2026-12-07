"use client";

import { useState } from "react";
import { addDays, biggestGap, euro, looksLikeGroupthink, missingEvidence, namedCriteria, namedFounders, results, today } from "@/lib/calc";
import { Alert, Button, Card, H2, Nav, Text, type StepProps } from "./ui";

export function RevealStep({ d, set, go }: StepProps) {
  const risk = d.sort.condition === "risk";
  const founders = namedFounders(d);
  const crit = namedCriteria(d);
  const res = results(d);
  const gap = biggestGap(d);
  const groupthink = looksLikeGroupthink(d);
  const missing = missingEvidence(d);
  const leader = res[0];
  const runnerUp = res[1];
  const [owner, setOwner] = useState(founders[0]?.name ?? "");
  const [date, setDate] = useState(addDays(today(), 7));
  const [added, setAdded] = useState(false);

  if (!d.revealed) {
    return (
      <Card className="py-10 text-center">
        <p className="text-5xl">🤫</p>
        <H2>The leader speaks last</H2>
        <p className="mx-auto mb-6 max-w-sm text-sm text-slate-600">
          Whoever started this idea, or talks the most in the chat, comments last. Everyone else reacts to the results first.
        </p>
        <Button className="w-full" onClick={() => set((x) => ({ ...x, revealed: true }))}>
          Reveal results
        </Button>
      </Card>
    );
  }

  const devil = founders.find((f) => f.id === d.devil);
  const maxScore = 5;

  return (
    <div className="space-y-4">
      <Card>
        <H2 sub="Weighted decision matrix · average of everyone's weights × scores (out of 5)">Ranking</H2>
        <div className="space-y-3">
          {res.map((r, i) => (
            <div key={r.option.id}>
              <div className="flex justify-between text-sm">
                <span className={`font-medium ${i === 0 ? "text-brand-700" : "text-slate-700"}`}>
                  {i + 1}. {r.option.name}
                </span>
                <span className="font-semibold tabular-nums">{r.score.toFixed(2)}</span>
              </div>
              <div className="mt-1 h-3 w-full rounded-full bg-slate-100">
                <div
                  className={`h-3 rounded-full ${i === 0 ? "bg-brand-600" : "bg-slate-400"}`}
                  style={{ width: `${(r.score / maxScore) * 100}%` }}
                />
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {founders.map((f, j) => `${f.name} ${r.perFounder[j]?.toFixed(2) ?? "–"}`).join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {risk && (
        <Card>
          <H2 sub="EV = p × strong + (1 − p) × weak (group averages)">Expected value</H2>
          <div className="space-y-2">
            {[...res]
              .sort((a, b) => b.ev - a.ev)
              .map((r) => (
                <div key={r.option.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-800">{r.option.name}</span>
                    <span className="font-semibold tabular-nums">{euro(r.ev)}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {Math.round(r.p * 100)}% × {euro(r.strong)} + {Math.round((1 - r.p) * 100)}% × {euro(r.weak)}
                  </p>
                </div>
              ))}
          </div>
        </Card>
      )}

      <Card>
        <H2 sub="Where do we disagree most?">Disagreement map</H2>
        <div className="mb-3 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1 pr-2 font-medium">Weights</th>
                {founders.map((f) => (
                  <th key={f.id} className="px-1 py-1 text-right font-medium">
                    {f.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {crit.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="py-1 pr-2 text-slate-700">{c.name}</td>
                  {founders.map((f) => (
                    <td key={f.id} className="px-1 py-1 text-right tabular-nums">
                      {d.ballots[f.id]?.weights[c.id] ?? 0}%
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {gap.kind === "values" && (
          <Alert tone="rose" title={`VALUES GAP · ${gap.criterion.name}`}>
            <p>{gap.weights.map((w) => `${w.founder.name} ${w.w}%`).join(" · ")}</p>
            <p className="mt-1 font-semibold">Agree priorities first.</p>
            <p>You don&apos;t disagree on facts — you value different things. Talk about why before arguing about options.</p>
          </Alert>
        )}
        {gap.kind === "facts" && (
          <div className="space-y-3">
            <Alert tone="rose" title={`FACTS GAP · ${gap.option.name} → ${gap.criterion.name}`}>
              <p>Similar weights, very different scores:</p>
              <ul className="mt-1 space-y-1">
                {gap.scores.map((s) => (
                  <li key={s.founder.id}>
                    <b>
                      {s.founder.name}: {s.s}/5
                    </b>{" "}
                    — {s.evidence ? `“${s.evidence}”` : <i>no evidence</i>}
                  </li>
                ))}
              </ul>
              <p className="mt-2 font-semibold">Check this fact: who, by when?</p>
            </Alert>
            <div className="grid grid-cols-2 gap-2">
              <Text label="Who" value={owner} onChange={setOwner} />
              <Text label="By when" type="date" value={date} onChange={setDate} />
            </div>
            <Button
              variant="ghost"
              className="w-full"
              disabled={added}
              onClick={() => {
                const text = `${gap.option.name}: check "${gap.criterion.name}" (scores ranged ${Math.min(
                  ...gap.scores.map((s) => s.s),
                )}–${Math.max(...gap.scores.map((s) => s.s))})`;
                set((x) => ({ ...x, record: { ...x.record, facts: [...x.record.facts, { text, owner, date }] } }));
                setAdded(true);
              }}
            >
              {added ? "Added to decision record ✓" : "Add to decision record"}
            </Button>
          </div>
        )}
        {gap.kind === "none" && <Alert tone="green" title="No big gap">Weights and scores are fairly close.</Alert>}
      </Card>

      {(groupthink || missing.length > 0) && (
        <Card>
          <H2>Warnings</H2>
          <div className="space-y-2">
            {groupthink && (
              <Alert tone="amber" title="Possible groupthink">
                The desire for consensus overwhelms the best decision (Janis). Everyone scored almost the same — did anyone hold back?
              </Alert>
            )}
            {missing.map((m) => (
              <Alert key={m.founder.id + m.option.id} tone="amber" title="Opinion, not evidence">
                {m.founder.name} gave no evidence for “{m.option.name}”.
              </Alert>
            ))}
          </div>
        </Card>
      )}

      {leader && (
        <Card>
          <H2 sub="Structured conflict: one person argues against the leading option">Devil&apos;s advocate</H2>
          {devil ? (
            <div className="space-y-2 text-sm">
              <p>
                <b>{devil.name}</b> argues <b>against</b> “{leader.option.name}”. Ask the group:
              </p>
              <ol className="list-decimal space-y-1 pl-5 text-slate-700">
                <li>What would have to go wrong for “{leader.option.name}” to fail in 6 months?</li>
                <li>Which of our evidence for it is opinion, not fact?</li>
                <li>
                  What is the strongest case for {runnerUp ? `“${runnerUp.option.name}”` : "doing nothing"} instead?
                </li>
              </ol>
              <button
                type="button"
                className="text-xs text-slate-500 underline"
                onClick={() => set((x) => ({ ...x, devil: null }))}
              >
                Pick someone else
              </button>
            </div>
          ) : (
            <Button
              className="w-full"
              variant="ghost"
              onClick={() => {
                const pick = founders[Math.floor(Math.random() * founders.length)];
                set((x) => ({ ...x, devil: pick?.id ?? null }));
              }}
            >
              🎲 Randomly assign a devil&apos;s advocate
            </Button>
          )}
        </Card>
      )}

      <Nav back={() => go(3)} next={() => go(5)} nextLabel="Write the decision record" />
    </div>
  );
}
