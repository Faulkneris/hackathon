import { uid } from "./example";

/** A programmed decision: one owner decides alone, up to a limit. */
export interface Rule {
  id: string;
  topic: string;
  owner: string;
  limit: number;
  createdAt: string;
}

const KEY = "faircall.rulebook.v1";

export const ruleText = (r: Pick<Rule, "topic" | "owner" | "limit">) =>
  `Decisions about ${r.topic || "…"}: ${r.owner || "…"} decides alone, limit €${(Number(r.limit) || 0).toLocaleString("en-US")}`;

export function exampleRules(): Rule[] {
  return [
    { id: "r-tools", topic: "design tools & subscriptions", owner: "Jonas", limit: 50, createdAt: "2026-11-02" },
    { id: "r-social", topic: "social media posts & ad tests", owner: "Mia", limit: 100, createdAt: "2026-11-10" },
    { id: "r-meetups", topic: "team snacks & meetups", owner: "Aistė", limit: 30, createdAt: "2026-11-18" },
  ];
}

export function loadRules(): Rule[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Rule[];
  } catch {
    /* fall through to the example rules */
  }
  const rules = exampleRules();
  saveRules(rules);
  return rules;
}

export function saveRules(rules: Rule[]) {
  localStorage.setItem(KEY, JSON.stringify(rules));
}

export function addRule(r: Pick<Rule, "topic" | "owner" | "limit">): Rule[] {
  const rules = [{ ...r, id: uid("r"), createdAt: new Date().toISOString().slice(0, 10) }, ...loadRules()];
  saveRules(rules);
  return rules;
}
