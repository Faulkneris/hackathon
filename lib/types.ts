import type { Commitment, Competence, Style } from "./theory";

export interface Person {
  id: string;
  name: string;
  title: string;
  start: string; // yyyy-mm-dd
  founder: boolean;
  reportsTo: string[]; // person ids
  hours?: number; // founders: hours worked per week
}

export interface FounderTask {
  id: string;
  founderId: string;
  task: string;
  hours: number;
  hireCould: boolean;
  handTo: string; // suggested hire id ("" = none)
  decider: string; // who may decide alone (person id)
}

export interface RoleCard {
  owns: string;
  decides: string;
  objective: string;
  krs: string[];
  rhythm: string;
}

export interface Lead {
  competence: Competence;
  commitment: Commitment;
  current: Style;
  was?: Style; // style used before it was switched in the app, so the change plan can still list the switch
}

export interface Team {
  company: string;
  people: Person[];
  tasks: FounderTask[];
  roles: Record<string, RoleCard>;
  lead: Record<string, Lead>;
  pulse: Record<string, number[]>; // hire id → 5 answers
  adkar: Record<string, boolean[]>; // hire id → 5 ticks
}

export interface StepProps {
  t: Team;
  set: (fn: (t: Team) => Team) => void;
  go: (step: number) => void;
  simple?: boolean; // Simplify view: fewer things, bigger controls
}
