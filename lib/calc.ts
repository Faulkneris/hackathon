import type { Ballot, Criterion, Decision, Founder, Option } from "./types";

export const activeOptions = (d: Decision): Option[] =>
  d.options.filter((o) => o.name.trim() && o.feasible && o.affordable && o.satisfactory);

export const namedFounders = (d: Decision): Founder[] => d.founders.filter((f) => f.name.trim());
export const namedCriteria = (d: Decision): Criterion[] => d.criteria.filter((c) => c.name.trim());

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const range = (xs: number[]) => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);

export const euro = (n: number) =>
  `${n < 0 ? "−" : ""}€${Math.abs(Math.round(n)).toLocaleString("en-US")}`;

export const weightSum = (b: Ballot, criteria: Criterion[]) =>
  criteria.reduce((s, c) => s + (Number(b.weights[c.id]) || 0), 0);

/** One founder's weighted score for one option (scale 1–5). */
export function founderScore(b: Ballot, optionId: string, criteria: Criterion[]): number {
  return criteria.reduce(
    (s, c) => s + ((Number(b.weights[c.id]) || 0) / 100) * (b.scores[optionId]?.[c.id] || 0),
    0,
  );
}

export interface OptionResult {
  option: Option;
  score: number; // group mean of weighted scores
  perFounder: number[];
  p: number;
  strong: number;
  weak: number;
  ev: number; // EV = p × strong + (1 − p) × weak
}

export function results(d: Decision): OptionResult[] {
  const crit = namedCriteria(d);
  const ballots = namedFounders(d)
    .map((f) => d.ballots[f.id])
    .filter(Boolean);
  return activeOptions(d)
    .map((o) => {
      const perFounder = ballots.map((b) => founderScore(b, o.id, crit));
      const p = mean(ballots.map((b) => (Number(b.prob[o.id]) || 0) / 100));
      const strong = mean(ballots.map((b) => Number(b.strong[o.id]) || 0));
      const weak = mean(ballots.map((b) => Number(b.weak[o.id]) || 0));
      return { option: o, score: mean(perFounder), perFounder, p, strong, weak, ev: p * strong + (1 - p) * weak };
    })
    .sort((a, b) => b.score - a.score);
}

export type Gap =
  | { kind: "values"; criterion: Criterion; spread: number; weights: { founder: Founder; w: number }[] }
  | {
      kind: "facts";
      criterion: Criterion;
      option: Option;
      spread: number;
      scores: { founder: Founder; s: number; evidence: string }[];
    }
  | { kind: "none" };

/**
 * Biggest disagreement. Weight spread is out of 100 points, score spread out of 4.
 * VALUES GAP: founders weigh a criterion differently -> agree priorities first.
 * FACTS GAP: similar weights but very different scores -> check the fact.
 */
export function biggestGap(d: Decision): Gap {
  const founders = namedFounders(d).filter((f) => d.ballots[f.id]);
  const crit = namedCriteria(d);
  const opts = activeOptions(d);
  if (founders.length < 2) return { kind: "none" };

  let wBest: { c: Criterion; spread: number } | null = null;
  for (const c of crit) {
    const spread = range(founders.map((f) => Number(d.ballots[f.id].weights[c.id]) || 0));
    if (!wBest || spread > wBest.spread) wBest = { c, spread };
  }
  let sBest: { c: Criterion; o: Option; spread: number } | null = null;
  for (const o of opts)
    for (const c of crit) {
      const spread = range(founders.map((f) => d.ballots[f.id].scores[o.id]?.[c.id] || 0));
      if (!sBest || spread > sBest.spread) sBest = { c, o, spread };
    }

  const wNorm = wBest ? wBest.spread / 40 : 0;
  const sNorm = sBest ? sBest.spread / 4 : 0;

  if (wBest && wBest.spread >= 20 && wNorm >= sNorm) {
    const c = wBest.c;
    return {
      kind: "values",
      criterion: c,
      spread: wBest.spread,
      weights: founders.map((f) => ({ founder: f, w: Number(d.ballots[f.id].weights[c.id]) || 0 })),
    };
  }
  if (sBest && sBest.spread >= 2) {
    const { c, o } = sBest;
    return {
      kind: "facts",
      criterion: c,
      option: o,
      spread: sBest.spread,
      scores: founders.map((f) => ({
        founder: f,
        s: d.ballots[f.id].scores[o.id]?.[c.id] || 0,
        evidence: d.ballots[f.id].evidence[o.id] || "",
      })),
    };
  }
  return { kind: "none" };
}

/** Groupthink signal: every founder gives every option almost the same weighted score. */
export function looksLikeGroupthink(d: Decision): boolean {
  const r = results(d);
  if (!r.length || r[0].perFounder.length < 2) return false;
  return r.every((x) => range(x.perFounder) <= 0.25);
}

export function missingEvidence(d: Decision): { founder: Founder; option: Option }[] {
  const out: { founder: Founder; option: Option }[] = [];
  for (const f of namedFounders(d)) {
    const b = d.ballots[f.id];
    if (!b) continue;
    for (const o of activeOptions(d)) if (!b.evidence[o.id]?.trim()) out.push({ founder: f, option: o });
  }
  return out;
}

export function addDays(iso: string, days: number): string {
  const base = iso ? new Date(iso) : new Date();
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export const today = () => new Date().toISOString().slice(0, 10);
