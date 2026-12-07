import type { Ballot, Criterion, Decision, Founder, Option, Shortcuts } from "./types";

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

const ballotsOf = (d: Decision) => namedFounders(d).filter((f) => d.ballots[f.id]);
const VALUES_SPREAD = 20; // weight points (out of 100)
const INFO_SPREAD = 2; // score points (out of 4)

export interface ValuesGap {
  criterion: Criterion;
  spread: number;
  weights: { founder: Founder; w: number }[];
}

/** VALUES GAP: founders weigh a criterion very differently -> agree priorities first. */
export function valuesGaps(d: Decision): ValuesGap[] {
  const founders = ballotsOf(d);
  if (founders.length < 2) return [];
  return namedCriteria(d)
    .map((c) => {
      const weights = founders.map((f) => ({ founder: f, w: Number(d.ballots[f.id].weights[c.id]) || 0 }));
      return { criterion: c, spread: range(weights.map((x) => x.w)), weights };
    })
    .filter((g) => g.spread >= VALUES_SPREAD)
    .sort((a, b) => b.spread - a.spread);
}

export interface InformationGap {
  option: Option;
  criterion: Criterion;
  spread: number;
  scores: { founder: Founder; s: number; evidence: string }[];
}

/** INFORMATION GAP: similar weights on a criterion, but very different scores -> check the fact. */
export function informationGaps(d: Decision): InformationGap[] {
  const founders = ballotsOf(d);
  if (founders.length < 2) return [];
  const valueCrit = new Set(valuesGaps(d).map((g) => g.criterion.id));
  const out: InformationGap[] = [];
  for (const o of activeOptions(d))
    for (const c of namedCriteria(d)) {
      if (valueCrit.has(c.id)) continue;
      const scores = founders.map((f) => ({
        founder: f,
        s: d.ballots[f.id].scores[o.id]?.[c.id] || 0,
        evidence: d.ballots[f.id].evidence[o.id] || "",
      }));
      const spread = range(scores.map((x) => x.s));
      if (spread >= INFO_SPREAD) out.push({ option: o, criterion: c, spread, scores });
    }
  return out.sort((a, b) => b.spread - a.spread);
}

export interface ConstraintsGap {
  budgets: { founder: Founder; budget: number }[];
  deadlines: { founder: Founder; deadline: string }[];
  budgetGap: boolean;
  deadlineGap: boolean;
  budgetRatio: number;
  deadlineDays: number;
}

const DAY = 86_400_000;

/** CONSTRAINTS GAP: budget answers differ by 1.5x or more, or deadlines by 30+ days. */
export function constraintsGap(d: Decision): ConstraintsGap | null {
  const founders = ballotsOf(d);
  if (founders.length < 2) return null;
  const budgets = founders.map((f) => ({ founder: f, budget: Number(d.ballots[f.id].budget) || 0 }));
  const deadlines = founders.map((f) => ({ founder: f, deadline: d.ballots[f.id].deadline || "" }));
  const b = budgets.map((x) => x.budget).filter((x) => x > 0);
  const t = deadlines.map((x) => Date.parse(x.deadline)).filter((x) => !Number.isNaN(x));
  const budgetRatio = b.length >= 2 ? Math.max(...b) / Math.min(...b) : 1;
  const deadlineDays = t.length >= 2 ? Math.round(range(t) / DAY) : 0;
  const budgetGap = budgetRatio >= 1.5;
  const deadlineGap = deadlineDays >= 30;
  if (!budgetGap && !deadlineGap) return null;
  return { budgets, deadlines, budgetGap, deadlineGap, budgetRatio, deadlineDays };
}

/** PATTERNS WARNING: shortcuts each founder admitted to in the blind round. */
export function shortcutsUsed(d: Decision): { founder: Founder; shortcuts: (keyof Shortcuts)[] }[] {
  return ballotsOf(d)
    .map((f) => {
      const s: Partial<Shortcuts> = d.ballots[f.id].shortcuts ?? {};
      return { founder: f, shortcuts: (Object.keys(s) as (keyof Shortcuts)[]).filter((k) => s[k]) };
    })
    .filter((x) => x.shortcuts.length > 0);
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
