// Growth simulator: a deterministic model of what breaks as a start-up grows from 5 to 25 people.
// All numbers are simple, visible assumptions so a reviewer can check them by hand.

export const SIM = {
  min: 5,
  max: 25,
  founders: 3,
  limit: 50, // healthy founder week (h)
  hPerReport: 2, // h/week per direct report (1:1s, questions, reviews)
  onboarding: 4, // h/week onboarding new hires each month
};

export type Mode = "asis" | "outgrow";

export interface Snapshot {
  n: number;
  hires: number;
  leads: number; // team leads (With Outgrow only, from 10 people)
  founderReports: number; // direct reports of the busiest founder
  twoBosses: number;
  approvals: number; // decisions per week waiting for a founder
  lines: number; // communication lines n(n-1)/2
  hours: number; // busiest founder h/week
}

export function snapshot(n: number, mode: Mode): Snapshot {
  const hires = Math.max(0, n - SIM.founders);
  const lines = (n * (n - 1)) / 2;
  if (mode === "asis") {
    // Everyone reports straight to a founder, founders keep their old tasks, nobody decides alone.
    const founderReports = Math.ceil(hires / SIM.founders);
    const approvals = hires * 3;
    const hours = Math.round(36 + SIM.hPerReport * founderReports + hires * 1 + SIM.onboarding);
    return { n, hires, leads: 0, founderReports, twoBosses: Math.floor(hires / 5), approvals, lines, hours };
  }
  // With Outgrow: tasks handed off, role cards give decision rights, team leads from 10 people, max 5 reports.
  const leads = n >= 10 ? Math.ceil(hires / 5) : 0;
  const founderReports = leads ? Math.ceil(leads / SIM.founders) + 1 : Math.ceil(hires / SIM.founders);
  const approvals = Math.round(hires * 0.4);
  const hours = Math.round(30 + SIM.hPerReport * founderReports + hires * 0.2 + SIM.onboarding);
  return { n, hires, leads, founderReports, twoBosses: 0, approvals, lines, hours };
}

export interface BreakPoint {
  id: string;
  at: number; // headcount where it first breaks (As-is)
  title: string;
  theory: string;
  symptom: string;
  fix: string;
  step: number; // app view to open
}

const firstN = (test: (s: Snapshot) => boolean) => {
  for (let n = SIM.min; n <= SIM.max; n++) if (test(snapshot(n, "asis"))) return n;
  return SIM.max + 1;
};

export function breakPoints(): BreakPoint[] {
  return [
    {
      id: "boss",
      at: firstN((s) => s.twoBosses > 0),
      title: "Someone gets two bosses",
      theory: "Fayol · Unity of command",
      symptom: "A hire takes orders from two founders and doesn't know whose priority comes first.",
      fix: "One manager per person, set on the org chart.",
      step: 1,
    },
    {
      id: "hours",
      at: firstN((s) => s.hours > SIM.limit),
      title: "Founder becomes the bottleneck",
      theory: "Fayol · Division of work",
      symptom: "The busiest founder passes 50 h/week and still does tasks a hire could do.",
      fix: "Hand off tasks a hire could do, then check founder hours in the structure scan.",
      step: 2,
    },
    {
      id: "approvals",
      at: firstN((s) => s.approvals > 30),
      title: "Decisions queue up",
      theory: "Fayol · Authority = responsibility",
      symptom: "More than 30 decisions a week wait for a founder's yes.",
      fix: "Role cards say what each person decides alone.",
      step: 3,
    },
    {
      id: "lines",
      at: firstN((s) => s.lines > 100),
      title: "Nobody knows who owns what",
      theory: "OKRs · clear goals",
      symptom: "Over 100 possible lines of communication; goals live in people's heads.",
      fix: "One shared page of role cards with measurable Key Results.",
      step: 3,
    },
    {
      id: "leading",
      at: firstN((s) => s.hours > 56),
      title: "New hires get no direction",
      theory: "Situational leadership",
      symptom: "Founders are too busy to direct beginners, so new hires are left to sink or swim.",
      fix: "Match the leadership style (S1–S4) to each person's development level.",
      step: 4,
    },
    {
      id: "span",
      at: firstN((s) => s.founderReports > 5),
      title: "Span of control breaks",
      theory: "Fayol · Scalar chain",
      symptom: "A founder has more than 5 direct reports; 1:1s get skipped and feedback stops.",
      fix: "Team leads from 10 people, max 5 reports each.",
      step: 1,
    },
  ].sort((a, b) => a.at - b.at);
}
