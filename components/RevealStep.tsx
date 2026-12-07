"use client";

import { useState } from "react";
import {
  addDays,
  constraintsGap,
  euro,
  informationGaps,
  looksLikeGroupthink,
  missingEvidence,
  namedFounders,
  results,
  shortcutsUsed,
  today,
  valuesGaps,
  type OptionResult,
} from "@/lib/calc";
import type { Decision, Shortcuts } from "@/lib/types";
import { SHORTCUT_LABELS } from "./BlindStep";
import { Alert, Button, Card, Choice, H2, Nav, Text, type StepProps } from "./ui";

function GapCard({ tag, tone, title, action, children }: {
  tag: string;
  tone: "rose" | "amber" | "blue" | "violet";
  title: string;
  action: string;
  children: React.ReactNode;
}) {
  const t = {
    rose: "border-rose-300 bg-rose-50 text-rose-700",
    amber: "border-amber-300 bg-amber-50 text-amber-800",
    blue: "border-brand-100 bg-brand-50 text-brand-700",
    violet: "border-violet-300 bg-violet-50 text-violet-700",
  }[tone];
  return (
    <section className={`rounded-2xl border-2 bg-white p-4 shadow-sm ${t.split(" ")[0]}`}>
      <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-bold tracking-wide ${t}`}>{tag}</span>
      <h3 className="mt-2 text-base font-semibold text-slate-900">{title}</h3>
      <p className={`mb-3 text-sm font-semibold ${t.split(" ").pop()}`}>→ {action}</p>
      <div className="text-sm text-slate-700">{children}</div>
    </section>
  );
}

const fmtDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

function framing(d: Decision, leader: OptionResult, runnerUp?: OptionResult): { gain: string; loss: string } {
  const name = leader.option.name;
  const L = d.lenses;
  if (L.leadingOption === leader.option.id && L.gainText.trim() && L.lossText.trim()) {
    return { gain: L.gainText, loss: L.lossText };
  }
  if (d.sort.condition === "risk") {
    const p = Math.round(leader.p * 100);
    return {
      gain: `If we choose “${name}”, we have a ${p}% chance of gaining ${euro(leader.strong)}.`,
      loss:
        leader.weak < 0
          ? `If we choose “${name}”, we have a ${100 - p}% chance of losing ${euro(-leader.weak)}.`
          : `If we choose “${name}”, there is a ${100 - p}% chance we end up with only ${euro(leader.weak)}.`,
    };
  }
  return {
    gain: `If we choose “${name}”, we get our best option: ${leader.score.toFixed(1)} out of 5.`,
    loss: `If we choose “${name}”, we give up ${runnerUp ? `“${runnerUp.option.name}”` : "the other options"} and still miss ${(5 - leader.score).toFixed(1)} points of an ideal option.`,
  };
}

export function RevealStep({ d, set, go }: StepProps) {
  const risk = d.sort.condition === "risk";
  const founders = namedFounders(d);
  const res = results(d);
  const leader = res[0];
  const runnerUp = res[1];
  const values = valuesGaps(d);
  const info = informationGaps(d);
  const constraints = constraintsGap(d);
  const shortcuts = shortcutsUsed(d);
  const groupPatterns = (Object.keys(d.lenses.patterns) as (keyof Shortcuts)[]).filter((k) => d.lenses.patterns[k]);
  const groupthink = looksLikeGroupthink(d);
  const missing = missingEvidence(d);
  const [owner, setOwner] = useState(founders[0]?.name ?? "");
  const [date, setDate] = useState(addDays(today(), 7));
  const [added, setAdded] = useState(false);

  if (!d.revealed) {
    return (
      <Card className="py-10 text-center">
        <p className="text-5xl">🤫</p>
        <H2>The leader speaks last</H2>
        <p className="mx-auto mb-6 max-w-sm text-sm text-slate-600">
          Whoever started this idea, or talks the most in the chat, comments last. Everyone else reacts to the diagnosis first.
        </p>
        <Button className="w-full" onClick={() => set((x) => ({ ...x, revealed: true }))}>
          Show the disagreement diagnosis
        </Button>
      </Card>
    );
  }

  const devil = founders.find((f) => f.id === d.devil);
  const gapCount = values.length + info.length + (constraints ? 1 : 0) + (shortcuts.length || groupPatterns.length ? 1 : 0);
  const top = info[0];
  const frame = leader ? framing(d, leader, runnerUp) : null;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Disagreement diagnosis</h2>
        <p className="text-sm text-slate-600">
          What do you <i>really</i> disagree about? Four lenses: values, information, constraints, patterns — plus a framing check.
        </p>
      </div>

      {gapCount === 0 && (
        <Alert tone="green" title="No big gap found">
          Weights, scores, budget and deadline answers are fairly close, and nobody ticked a shortcut.
        </Alert>
      )}

      {values.length > 0 && (
        <GapCard tag="VALUES GAP" tone="rose" title="You value different things" action="Agree priorities first">
          <p className="mb-2">You don&apos;t disagree on facts — you weigh the criteria differently. Talk about why before arguing about options.</p>
          {values.map((g) => (
            <div key={g.criterion.id} className="mb-2 rounded-xl bg-slate-50 p-2">
              <p className="font-medium text-slate-800">
                {g.criterion.name} <span className="text-xs text-slate-500">(spread {g.spread} points)</span>
              </p>
              <p className="text-xs">{g.weights.map((w) => `${w.founder.name} ${w.w}%`).join(" · ")}</p>
            </div>
          ))}
        </GapCard>
      )}

      {top && (
        <GapCard
          tag="INFORMATION GAP"
          tone="blue"
          title={`${top.option.name} → ${top.criterion.name}`}
          action="Check this fact: who, by when"
        >
          <p className="mb-2">You agree this criterion matters, but your scores are far apart. Someone has a fact the others don&apos;t.</p>
          <div className={`grid gap-2 ${top.scores.length >= 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {top.scores.map((s) => (
              <div key={s.founder.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                <p className="text-xs font-semibold text-slate-800">{s.founder.name}</p>
                <p className="text-2xl font-bold text-brand-700">{s.s}/5</p>
                <p className="text-xs text-slate-600">{s.evidence ? `“${s.evidence}”` : <i className="text-rose-600">no evidence</i>}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Text label="Who checks" value={owner} onChange={setOwner} />
            <Text label="By when" type="date" value={date} onChange={setDate} />
          </div>
          <Button
            variant="ghost"
            className="mt-2 w-full"
            disabled={added}
            onClick={() => {
              const text = `${top.option.name}: check "${top.criterion.name}" (scores ranged ${Math.min(
                ...top.scores.map((s) => s.s),
              )}–${Math.max(...top.scores.map((s) => s.s))})`;
              set((x) => ({ ...x, record: { ...x.record, facts: [...x.record.facts, { text, owner, date }] } }));
              setAdded(true);
            }}
          >
            {added ? "Added to decision record ✓" : "Add to decision record"}
          </Button>
          {info.length > 1 && (
            <p className="mt-2 text-xs text-slate-500">
              Also far apart: {info.slice(1, 4).map((g) => `${g.option.name} → ${g.criterion.name}`).join("; ")}
            </p>
          )}
        </GapCard>
      )}

      {constraints && (
        <GapCard
          tag="CONSTRAINTS GAP"
          tone="amber"
          title="You picture different limits"
          action="Agree the real budget and deadline first"
        >
          <p className="mb-2">
            {constraints.budgetGap && `Budget answers differ ${constraints.budgetRatio.toFixed(1)}×. `}
            {constraints.deadlineGap && `Deadlines are ${constraints.deadlineDays} days apart.`} You may be scoring different problems.
          </p>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="py-1 font-medium">Founder</th>
                <th className={`py-1 text-right font-medium ${constraints.budgetGap ? "text-amber-700" : ""}`}>Budget</th>
                <th className={`py-1 text-right font-medium ${constraints.deadlineGap ? "text-amber-700" : ""}`}>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {constraints.budgets.map((b, i) => (
                <tr key={b.founder.id} className="border-t border-slate-100">
                  <td className="py-1 font-medium text-slate-800">{b.founder.name}</td>
                  <td className="py-1 text-right tabular-nums">{b.budget ? euro(b.budget) : "—"}</td>
                  <td className="py-1 text-right">{fmtDate(constraints.deadlines[i].deadline)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(d.lenses.budget || d.lenses.deadline) && (
            <p className="mt-2 text-xs text-slate-500">
              Written in the Lenses step: {[d.lenses.budget, d.lenses.deadline].filter(Boolean).join(" · ")}
            </p>
          )}
        </GapCard>
      )}

      {(shortcuts.length > 0 || groupPatterns.length > 0) && (
        <GapCard tag="PATTERNS WARNING" tone="violet" title="Shortcuts in play" action="This may be a shortcut, not a reason">
          <ul className="space-y-1">
            {shortcuts.map((s) => (
              <li key={s.founder.id}>
                <b>{s.founder.name}:</b> {s.shortcuts.map((k) => SHORTCUT_LABELS[k].toLowerCase()).join(", ")}
              </li>
            ))}
            {groupPatterns.length > 0 && (
              <li>
                <b>The group (Lenses step):</b> {groupPatterns.map((k) => SHORTCUT_LABELS[k].toLowerCase()).join(", ")}
              </li>
            )}
          </ul>
          <p className="mt-2 text-xs text-slate-500">Ask: would I still score it this way if I had to show the evidence?</p>
        </GapCard>
      )}

      {leader && frame && (
        <GapCard tag="FRAMING CHECK" tone="blue" title={`Leading option: ${leader.option.name}`} action="Does it still win?">
          <div className="space-y-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2">
              <p className="text-[11px] font-semibold uppercase text-emerald-700">As a gain</p>
              <p>{frame.gain}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-2">
              <p className="text-[11px] font-semibold uppercase text-rose-700">As a loss</p>
              <p>{frame.loss}</p>
            </div>
            <Choice
              value={d.framingStillWins ?? null}
              onChange={(v) => set((x) => ({ ...x, framingStillWins: v }))}
              options={[
                { value: true, label: "Yes, still wins" },
                { value: false, label: "Not so sure" },
              ]}
            />
            {d.framingStillWins === false && (
              <Alert tone="amber" title="Framing effect">
                Your preference moved with the wording, not the facts. Settle the gaps above before deciding.
              </Alert>
            )}
          </div>
        </GapCard>
      )}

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
                <div className={`h-3 rounded-full ${i === 0 ? "bg-brand-600" : "bg-slate-400"}`} style={{ width: `${(r.score / 5) * 100}%` }} />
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
                <li>What is the strongest case for {runnerUp ? `“${runnerUp.option.name}”` : "doing nothing"} instead?</li>
              </ol>
              <button type="button" className="text-xs text-slate-500 underline" onClick={() => set((x) => ({ ...x, devil: null }))}>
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
