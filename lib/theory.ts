// All theory names, labels and statements live here so they can be renamed in one place.

export const APP = {
  name: "Outgrow",
  tagline: "Clear roles, goals and feedback while your start-up grows from 5 to 25.",
  footer: "All data in this app is invented example data.",
};

export const STEPS = [
  { name: "Team", term: "Organisation chart" },
  { name: "Structure scan", term: "Fayol: division of work · authority · unity of command" },
  { name: "Role cards", term: "OKRs (Objectives & Key Results)" },
  { name: "Leadership match", term: "Situational leadership (Hersey & Blanchard)" },
  { name: "Team pulse", term: "Hawthorne studies → psychological safety" },
  { name: "Change plan", term: "Lewin · Kotter · ADKAR" },
];

// ---------- Step 2: Fayol ----------
export const FAYOL = {
  founderHoursLimit: 50,
  divisionOfWork: {
    principle: "Division of work",
    title: "Hand these off",
    explain: "Specialising work makes people more productive. A founder doing tasks a hire could do blocks both of them.",
  },
  authority: {
    principle: "Authority and responsibility",
    title: "Responsibility without authority",
    explain: "Whoever is responsible for a task also needs the right to decide on it, otherwise every decision waits for a founder.",
  },
  unityOfCommand: {
    principle: "Unity of command",
    title: "One boss per person",
    explain: "Each person should get instructions from one manager. Two bosses means mixed priorities and no one to ask.",
  },
};

// ---------- Step 3: OKRs ----------
export const OKR = {
  objective: "Objective",
  objectiveHint: "Qualitative and inspiring: where do you want to be?",
  keyResult: "Key Result",
  keyResultHint: "Must contain a number and a date, e.g. \"Reply to 90% of tickets within 4 h by 31 Mar 2027\".",
  notMeasurable: "Not measurable",
  notMeasurableExplain: "A Key Result needs a number and a date.",
  owns: "What I own",
  decides: "What I decide alone",
  rhythm: "Feedback rhythm",
  rhythms: ["Daily check-in", "Weekly 1:1", "Every two weeks", "Monthly review"],
};

// ---------- Step 4: Situational leadership ----------
export type Competence = "low" | "some" | "high";
export type Commitment = "low" | "variable" | "high";
export type DLevel = "D1" | "D2" | "D3" | "D4";
export type Style = "S1" | "S2" | "S3" | "S4";

export const COMPETENCE: { value: Competence; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "some", label: "Some" },
  { value: "high", label: "High" },
];
export const COMMITMENT: { value: Commitment; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "variable", label: "Variable" },
  { value: "high", label: "High" },
];

// competence × commitment → development level
export const D_MATRIX: Record<Competence, Record<Commitment, DLevel>> = {
  low: { high: "D1", variable: "D1", low: "D2" },
  some: { low: "D2", variable: "D2", high: "D3" },
  high: { low: "D3", variable: "D3", high: "D4" },
};

export const D_LEVELS: Record<DLevel, { name: string; style: Style }> = {
  D1: { name: "Enthusiastic beginner", style: "S1" },
  D2: { name: "Disillusioned learner", style: "S2" },
  D3: { name: "Capable but cautious", style: "S3" },
  D4: { name: "Self-reliant achiever", style: "S4" },
};

export const STYLES: Record<Style, { name: string; week: string }> = {
  S1: { name: "Directing", week: "Show exactly how, set clear steps and deadlines, check in daily." },
  S2: { name: "Coaching", week: "Explain the why, ask for their ideas, still decide together and praise progress." },
  S3: { name: "Supporting", week: "Let them lead the work; listen, encourage and remove blockers when asked." },
  S4: { name: "Delegating", week: "Hand over the goal and the decision, agree when to report back, then step away." },
};

export const MISMATCH = {
  title: "Style mismatch",
  explain: "The style you use now does not fit this person's development level.",
};

// ---------- Step 5: Team pulse ----------
export const PULSE = {
  scale: "1 = strongly disagree · 5 = strongly agree",
  note:
    "The Hawthorne studies (Western Electric, 1924–1932) showed that attention and social conditions at work change performance, not only lighting or pay. Psychological safety (Edmondson) is the modern version: people perform when they can speak up without fear.",
  statements: [
    {
      text: "I can admit a mistake without being blamed",
      fix: "Founders share one of their own mistakes at the next team meeting and what they learned from it.",
      kotter: 8,
    },
    {
      text: "I can ask a question without looking stupid",
      fix: "Open a #no-stupid-questions channel and have each founder answer there within a day.",
      kotter: 8,
    },
    {
      text: "I know who to go to for what",
      fix: "Publish the role cards in one shared \"Who owns what\" page and pin it in the team chat.",
      kotter: 4,
    },
    {
      text: "Someone noticed my work this week",
      fix: "End every Friday with 10 minutes of shout-outs: each person names one piece of work they noticed.",
      kotter: 7,
    },
    {
      text: "My ideas are taken seriously",
      fix: "Give every idea a written reply within a week: yes, no (with the reason), or \"test it\".",
      kotter: 5,
    },
  ],
};

// ---------- Step 6: ADKAR, Lewin, Kotter ----------
export const ADKAR = [
  { key: "A", name: "Awareness", question: "Knows why the team is changing", fix: "Explain the why in a 1:1: what breaks if we stay as we are." },
  { key: "D", name: "Desire", question: "Wants to take part in the change", fix: "Ask what's in it for them; link their role to something they care about." },
  { key: "K", name: "Knowledge", question: "Knows how to do the new role", fix: "Pair them with the person who did it before for a week of shadowing." },
  { key: "A", name: "Ability", question: "Can actually do it day to day", fix: "Give them a small real task with feedback the same day." },
  { key: "R", name: "Reinforcement", question: "Gets recognised for the new way", fix: "Recognise the new behaviour publicly and add it to their next review." },
];

export const ADKAR_KOTTER = [3, 3, 6, 6, 7]; // which Kotter step each ADKAR fix belongs to

export const LEWIN = [
  { name: "Unfreeze", explain: "Make clear why the old way no longer works.", kotter: [1, 2, 3] },
  { name: "Change", explain: "Move people to the new roles and ways of working.", kotter: [4, 5, 6] },
  { name: "Refreeze", explain: "Lock the new way in so it sticks.", kotter: [7, 8] },
];

export const KOTTER: Record<number, string> = {
  1: "Create a sense of urgency",
  2: "Build a guiding coalition",
  3: "Form a strategic vision",
  4: "Communicate the vision",
  5: "Remove barriers, empower action",
  6: "Generate short-term wins",
  7: "Sustain acceleration",
  8: "Anchor the change in the culture",
};

// Which Kotter step each kind of fix from steps 2–5 goes into
export const FIX_KOTTER = {
  founderOverload: 1,
  unityOfCommand: 2,
  handOff: 5,
  authority: 5,
  notMeasurable: 3,
  shareRoleCards: 4,
  styleMismatch: 6,
};
