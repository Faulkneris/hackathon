export type Condition = "certainty" | "risk" | "uncertainty";
export type DecisionType = "programmed" | "nonprogrammed";

export interface Founder {
  id: string;
  name: string;
}

export interface Criterion {
  id: string;
  name: string;
}

export interface Option {
  id: string;
  name: string;
  feasible: boolean;
  affordable: boolean;
  satisfactory: boolean;
}

/** One founder's private answers in the blind round. */
export interface Ballot {
  weights: Record<string, number>; // criterionId -> % (sum 100)
  scores: Record<string, Record<string, number>>; // optionId -> criterionId -> 1..5
  evidence: Record<string, string>; // optionId -> one line
  prob: Record<string, number>; // optionId -> % chance of strong outcome
  strong: Record<string, number>; // optionId -> € if strong
  weak: Record<string, number>; // optionId -> € if weak
  budget: number; // "What limits us?" — budget € this founder thinks we have
  deadline: string; // ISO date this founder thinks we must deliver by
  shortcuts: Shortcuts; // "Which shortcut might you be using?"
}

export interface Shortcuts {
  familiar: boolean;
  anchor: boolean;
  majority: boolean;
  gut: boolean;
}

export interface FactCheck {
  text: string;
  owner: string;
  date: string;
}

export interface Decision {
  step: number; // 0 Sort, 1 Frame, 2 Lenses, 3 Blind, 4 Reveal, 5 Record
  sort: {
    reversible: boolean | null;
    recurring: boolean | null;
    costHigh: boolean | null;
    manyPeople: boolean | null;
    type: DecisionType | null;
    owner: string;
    topic: string; // programmed rule: "Decisions about <topic>"
    limit: string; // programmed rule: limit in €
    condition: Condition | null;
  };
  name: string;
  founders: Founder[];
  criteria: Criterion[];
  options: Option[];
  lenses: {
    facts: string;
    unknowns: string;
    deadline: string;
    budget: string;
    people: string;
    patterns: Shortcuts;
    leadingOption: string;
    gainText: string;
    lossText: string;
    stillWins: boolean | null;
  };
  ballots: Record<string, Ballot>; // founderId -> ballot
  revealed: boolean;
  framingStillWins: boolean | null; // framing check in the diagnosis
  devil: string | null; // founderId
  record: {
    chosen: string;
    why: string;
    facts: FactCheck[];
    stopIf: string;
    stopBy: string;
    review: string;
    secondChance: boolean | null;
  };
}
