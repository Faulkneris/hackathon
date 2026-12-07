import { ADKAR, ADKAR_KOTTER, D_LEVELS, D_MATRIX, FAYOL, FIX_KOTTER, KOTTER, LEWIN, OKR, PULSE, STYLES } from "./theory";
import type { DLevel, Style } from "./theory";
import type { Lead, Person, RoleCard, Team } from "./types";

export const uid = () => Math.random().toString(36).slice(2, 9);

export const founders = (t: Team) => t.people.filter((p) => p.founder);
export const hires = (t: Team) => t.people.filter((p) => !p.founder);
export const nameOf = (t: Team, id: string) => t.people.find((p) => p.id === id)?.name || "—";

export const emptyRole = (): RoleCard => ({ owns: "", decides: "", objective: "", krs: ["", ""], rhythm: OKR.rhythms[1] });
export const defaultLead = (): Lead => ({ competence: "some", commitment: "variable", current: "S2" });
export const roleOf = (t: Team, id: string) => t.roles[id] || emptyRole();
export const leadOf = (t: Team, id: string) => t.lead[id] || defaultLead();
export const adkarOf = (t: Team, id: string) => t.adkar[id] || [false, false, false, false, false];

// ---------- Fayol ----------
export const isHandedOff = (x: { hireCould: boolean; handTo: string; decider: string }) => x.hireCould && !!x.handTo && x.decider === x.handTo;

export function founderLoad(t: Team, f: Person) {
  const tasks = t.tasks.filter((x) => x.founderId === f.id);
  const taskHours = tasks.reduce((s, x) => s + (x.hours || 0), 0);
  const handed = tasks.filter(isHandedOff);
  const handedHours = handed.reduce((s, x) => s + (x.hours || 0), 0);
  const hours = Math.max(0, (f.hours ?? taskHours) - handedHours);
  const handOff = tasks.filter((x) => x.hireCould && !isHandedOff(x));
  return { tasks, taskHours, hours, handed, handedHours, handOff, overloaded: hours > FAYOL.founderHoursLimit, flagged: hours > FAYOL.founderHoursLimit || handOff.length > 0 };
}

export function authorityGaps(t: Team) {
  return t.tasks.filter((x) => x.hireCould && x.handTo && x.decider !== x.handTo);
}

export function multiBoss(t: Team) {
  return hires(t).filter((h) => h.reportsTo.length >= 2);
}

// ---------- OKR ----------
// Whole month words only, so "Decrease", "marketing" or "Junior" are not read as dates.
const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?";
const DATE_RE = new RegExp(
  [
    "\\b\\d{4}-\\d{1,2}-\\d{1,2}\\b", // 2027-03-31
    "\\b\\d{1,2}[./-]\\d{1,2}[./-]\\d{2,4}\\b", // 31.03.2027, 31/3/27 (a decimal like 4.5 is not a date)
    "\\b\\d{1,2}/\\d{1,2}\\b", // 31/3
    `\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}(?:\\s+\\d{4})?`, // 31 Mar 2027
    `\\b${MONTH}(?:\\s+\\d{1,2}(?:st|nd|rd|th)?\\b)?(?:,?\\s+\\d{4})?`, // March 31, 2027
    "\\bQ[1-4](?:\\s+\\d{4})?\\b", // Q2 2027
    "\\b(?:end of|by)\\s+(?:week|month)\\s+\\d+\\b", // by week 6
  ].join("|"),
  "i",
);

export function isMeasurable(kr: string) {
  const m = kr.match(DATE_RE);
  if (!m) return false;
  const rest = kr.replace(m[0], " ");
  return /\d/.test(rest);
}

// ---------- Situational leadership ----------
export function dLevel(l: Lead): DLevel {
  return D_MATRIX[l.competence][l.commitment];
}
export function neededStyle(l: Lead): Style {
  return D_LEVELS[dLevel(l)].style;
}
export const styleLabel = (s: Style) => `${s} ${STYLES[s].name}`;

// Change the style someone is led with, remembering the original so the plan keeps the switch.
export function switchStyle(l: Lead, to: Style): Lead {
  const was = l.was ?? l.current;
  return { ...l, current: to, was: was === to ? undefined : was };
}

// ---------- Pulse ----------
export function pulseAverages(t: Team) {
  const answers = hires(t)
    .map((h) => t.pulse[h.id])
    .filter((a): a is number[] => Array.isArray(a) && a.length === PULSE.statements.length);
  const avgs = PULSE.statements.map((_, i) =>
    answers.length ? answers.reduce((s, a) => s + a[i], 0) / answers.length : 0,
  );
  let lowest = -1;
  if (answers.length) avgs.forEach((v, i) => (lowest === -1 || v < avgs[lowest] ? (lowest = i) : null));
  return { n: answers.length, avgs, lowest };
}

// ---------- ADKAR ----------
export function stuckAt(ticks: boolean[]) {
  const i = ticks.findIndex((x) => !x);
  return i; // -1 = all done
}

// ---------- Change plan ----------
export interface Fix {
  kotter: number;
  text: string;
  from: string; // step label
}

export function collectFixes(t: Team): Fix[] {
  const out: Fix[] = [];
  for (const f of founders(t)) {
    const l = founderLoad(t, f);
    if (l.overloaded)
      out.push({ kotter: FIX_KOTTER.founderOverload, from: "Structure", text: `Show the team ${f.name}'s ${l.hours} h/week: the founder is the bottleneck.` });
    for (const x of l.handOff)
      out.push({
        kotter: FIX_KOTTER.handOff,
        from: "Structure",
        text: `${FAYOL.divisionOfWork.title}: "${x.task}" (${x.hours} h) from ${f.name} to ${x.handTo ? nameOf(t, x.handTo) : "a hire"}, and let them decide it.`,
      });
    // Hand-offs agreed in the app still have to happen in real life, so they stay in the plan.
    for (const x of l.handed)
      out.push({
        kotter: FIX_KOTTER.handOff,
        from: "Structure",
        text: `Hand over "${x.task}" (${x.hours} h) from ${f.name} to ${nameOf(t, x.handTo)}; ${nameOf(t, x.handTo)} decides it from now on.`,
      });
  }
  for (const h of multiBoss(t))
    out.push({
      kotter: FIX_KOTTER.unityOfCommand,
      from: "Structure",
      text: `${FAYOL.unityOfCommand.title}: founders agree whether ${h.name} reports to ${h.reportsTo.map((id) => nameOf(t, id)).join(" or ")}.`,
    });

  let anyRole = false;
  for (const h of hires(t)) {
    const r = t.roles[h.id];
    if (!r) continue;
    anyRole = true;
    const bad = r.krs.filter((k) => k.trim() && !isMeasurable(k)).length;
    if (bad) out.push({ kotter: FIX_KOTTER.notMeasurable, from: "Role cards", text: `Rewrite ${bad} Key Result${bad > 1 ? "s" : ""} for ${h.name} with a number and a date.` });
  }
  if (anyRole) out.push({ kotter: FIX_KOTTER.shareRoleCards, from: "Role cards", text: "Share every role card with the whole team in one place." });

  for (const h of hires(t)) {
    const l = t.lead[h.id];
    if (!l) continue;
    const need = neededStyle(l);
    // Before any switch: from the current style. After a switch in the app: from the original one.
    const from = l.was ?? l.current;
    if (need !== from)
      out.push({
        kotter: FIX_KOTTER.styleMismatch,
        from: "Leadership",
        text: `Switch ${h.name} from ${styleLabel(from)} to ${styleLabel(need)}: ${STYLES[need].week}`,
      });
  }

  const p = pulseAverages(t);
  if (p.lowest >= 0) {
    const s = PULSE.statements[p.lowest];
    out.push({ kotter: s.kotter, from: "Team pulse", text: `Pulse is lowest on "${s.text}" (${p.avgs[p.lowest].toFixed(1)}): ${s.fix}` });  out.push({ kotter: 8, from: "Team pulse", text: "Run the team pulse again in 4 weeks and compare the averages." });
  }

  for (const h of hires(t)) {
    const i = stuckAt(adkarOf(t, h.id));
    if (i >= 0)
      out.push({ kotter: ADKAR_KOTTER[i], from: "ADKAR", text: `${h.name} is stuck at ${ADKAR[i].name}: ${ADKAR[i].fix}` });
  }
  return out;
}

export function planByPhase(t: Team) {
  const fixes = collectFixes(t);
  return LEWIN.map((ph) => ({
    ...ph,
    steps: ph.kotter.map((k) => ({ n: k, name: KOTTER[k], fixes: fixes.filter((f) => f.kotter === k) })),
  }));
}

export function planText(t: Team) {
  const lines = [`${t.company || "Our team"}: change plan (Outgrow)`, ""];
  for (const ph of planByPhase(t)) {
    lines.push(`== ${ph.name.toUpperCase()} == ${ph.explain}`);
    for (const s of ph.steps) {
      lines.push(`Kotter ${s.n}. ${s.name}`);
      if (!s.fixes.length) lines.push("  (nothing flagged)");
      for (const f of s.fixes) lines.push(`  - ${f.text}`);
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}

export function roleText(t: Team, h: Person) {
  const r = roleOf(t, h.id);
  return [
    `${h.name}, ${h.title}`,
    `Reports to: ${h.reportsTo.map((id) => nameOf(t, id)).join(", ") || "—"}`,
    `${OKR.owns}: ${r.owns}`,
    `${OKR.decides}: ${r.decides}`,
    `${OKR.objective}: ${r.objective}`,
    ...r.krs.filter((k) => k.trim()).map((k, i) => `KR${i + 1}: ${k}`),
    `${OKR.rhythm}: ${r.rhythm}`,
  ].join("\n");
}
