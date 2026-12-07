import type { Ballot, Decision, Shortcuts } from "./types";

export const noShortcuts = (): Shortcuts => ({ familiar: false, anchor: false, majority: false, gut: false });

let counter = 0;
export const uid = (prefix = "id") =>
  `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** A blank decision for "Start a new decision". */
export function blankDecision(): Decision {
  return {
    step: 0,
    sort: {
      reversible: null,
      recurring: null,
      costHigh: null,
      manyPeople: null,
      type: null,
      owner: "",
      topic: "",
      limit: "",
      condition: null,
    },
    name: "",
    founders: [
      { id: uid("f"), name: "" },
      { id: uid("f"), name: "" },
    ],
    criteria: [
      { id: uid("c"), name: "" },
      { id: uid("c"), name: "" },
      { id: uid("c"), name: "" },
    ],
    options: [0, 1, 2].map(() => ({
      id: uid("o"),
      name: "",
      feasible: true,
      affordable: true,
      satisfactory: true,
    })),
    lenses: {
      facts: "",
      unknowns: "",
      deadline: "",
      budget: "",
      people: "",
      patterns: { familiar: false, anchor: false, majority: false, gut: false },
      leadingOption: "",
      gainText: "",
      lossText: "",
      stillWins: null,
    },
    ballots: {},
    revealed: false,
    framingStillWins: null,
    devil: null,
    record: {
      chosen: "",
      why: "",
      facts: [],
      stopIf: "",
      stopBy: "",
      review: "",
      secondChance: null,
    },
  };
}

// Criteria order in the example: speed, cost, tech quality, team fit
const C = ["c-speed", "c-cost", "c-quality", "c-fit"];
const O = ["o-friend", "o-freelancer", "o-nocode"];

function ballot(
  weights: number[],
  scores: number[][],
  evidence: string[],
  risk: [number, number, number][],
  limits: { budget: number; deadline: string; shortcuts: Partial<Shortcuts> },
): Ballot {
  const b: Ballot = {
    weights: {},
    scores: {},
    evidence: {},
    prob: {},
    strong: {},
    weak: {},
    budget: limits.budget,
    deadline: limits.deadline,
    shortcuts: { ...noShortcuts(), ...limits.shortcuts },
  };
  C.forEach((c, i) => (b.weights[c] = weights[i]));
  O.forEach((o, i) => {
    b.scores[o] = {};
    C.forEach((c, j) => (b.scores[o][c] = scores[i][j]));
    b.evidence[o] = evidence[i];
    b.prob[o] = risk[i][0];
    b.strong[o] = risk[i][1];
    b.weak[o] = risk[i][2];
  });
  return b;
}

/**
 * Invented example: 3 founders, condition Risk, already scored.
 * Weights are similar, but scores on "Long-term tech quality" for the friend
 * differ a lot -> the diagnosis shows an INFORMATION GAP. Their budget and
 * deadline answers also differ a lot -> CONSTRAINTS GAP. Two shortcuts are ticked.
 */
export function exampleDecision(): Decision {
  return {
    step: 0,
    sort: {
      reversible: false,
      recurring: false,
      costHigh: true,
      manyPeople: true,
      type: "nonprogrammed",
      owner: "",
      topic: "",
      limit: "",
      condition: "risk",
    },
    name: "Hire our friend as CTO, a freelancer, or no-code for now?",
    founders: [
      { id: "f-aiste", name: "Aistė" },
      { id: "f-jonas", name: "Jonas" },
      { id: "f-mia", name: "Mia" },
    ],
    criteria: [
      { id: C[0], name: "Speed to MVP" },
      { id: C[1], name: "Cost over 6 months" },
      { id: C[2], name: "Long-term tech quality" },
      { id: C[3], name: "Team fit & trust" },
    ],
    options: [
      { id: O[0], name: "Hire our friend Lukas as CTO", feasible: true, affordable: true, satisfactory: true },
      { id: O[1], name: "Hire a freelancer", feasible: true, affordable: true, satisfactory: true },
      { id: O[2], name: "No-code for now", feasible: true, affordable: true, satisfactory: true },
      { id: "o-agency", name: "Dev agency", feasible: true, affordable: false, satisfactory: true },
    ],
    lenses: {
      facts:
        "Runway: €18,000\nFreelancer quote: €45/h, about €9,000 for the MVP\nNo-code plan: €32/month",
      unknowns:
        "Has Lukas ever shipped production code?\nWould Lukas accept equity instead of salary?",
      deadline: "Demo day, 15 March 2027",
      budget: "€18,000 runway",
      people: "3 founders, about 20 h/week each",
      patterns: { familiar: true, anchor: false, majority: true, gut: false },
      leadingOption: O[0],
      gainText: "If we hire Lukas, we have a 60% chance of a CTO who stays for years.",
      lossText: "If we hire Lukas, we have a 40% chance of losing 6 months and a friendship.",
      stillWins: null,
    },
    ballots: {
      "f-aiste": ballot(
        [30, 25, 25, 20],
        [
          [3, 4, 4, 5],
          [4, 2, 3, 2],
          [5, 5, 2, 3],
        ],
        [
          "He can start in 2 weeks and wants equity, not salary",
          "Upwork quote: €45/h, about €9,000 for the MVP",
          "Bubble plan is €32/month and we can build it ourselves",
        ],
        [
          [60, 80000, -10000],
          [50, 60000, -15000],
          [60, 40000, 0],
        ],
        { budget: 9000, deadline: "2027-02-01", shortcuts: { majority: true } },
      ),
      "f-jonas": ballot(
        [25, 30, 25, 20],
        [
          [4, 4, 5, 5],
          [4, 2, 3, 2],
          [5, 5, 1, 3],
        ],
        [
          "He built the backend of his internship project",
          "Freelancers usually leave after the contract",
          "We would have to rebuild everything later",
        ],
        [
          [70, 90000, -5000],
          [45, 60000, -15000],
          [55, 40000, 0],
        ],
        { budget: 18000, deadline: "2027-03-15", shortcuts: { familiar: true } },
      ),
      "f-mia": ballot(
        [30, 25, 20, 25],
        [
          [2, 4, 1, 4],
          [5, 2, 4, 3],
          [4, 5, 2, 3],
        ],
        [
          "He told me he has never shipped production code",
          "Two freelancers on our shortlist have 5-star reviews",
          "",
        ],
        [
          [30, 80000, -20000],
          [55, 60000, -15000],
          [65, 40000, 0],
        ],
        { budget: 5000, deadline: "2027-01-15", shortcuts: {} },
      ),
    },
    revealed: false,
    framingStillWins: null,
    devil: null,
    record: {
      chosen: "",
      why: "",
      facts: [],
      stopIf: "",
      stopBy: "",
      review: "",
      secondChance: null,
    },
  };
}
