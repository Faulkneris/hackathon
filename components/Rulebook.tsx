"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addRule, exampleRules, loadRules, ruleText, saveRules, type Rule } from "@/lib/rulebook";
import { Button, Card, CopyButton, H2, Text } from "./ui";

export function Rulebook() {
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [topic, setTopic] = useState("");
  const [owner, setOwner] = useState("");
  const [limit, setLimit] = useState("");

  useEffect(() => setRules(loadRules()), []);

  const update = (next: Rule[]) => {
    saveRules(next);
    setRules(next);
  };

  const all = (rules ?? []).map((r) => `• ${ruleText(r)}`).join("\n");

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-4">
      <header className="flex items-center justify-between border-b border-slate-200 py-4">
        <Link href="/" className="text-xl font-bold text-slate-900">
          Fair<span className="text-brand-600">Call</span>
        </Link>
        <Link href="/" className="text-sm font-medium text-brand-600">
          ← Back to decisions
        </Link>
      </header>

      <main className="flex-1 space-y-4 py-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Rulebook</h1>
          <p className="text-sm text-slate-600">
            Programmed decisions: small, recurring calls you never argue about again. One owner decides alone, up to a limit.
          </p>
        </div>

        <Card>
          <H2 sub={`${rules?.length ?? 0} rules`}>Our rules</H2>
          {rules === null ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : rules.length === 0 ? (
            <p className="text-sm text-slate-500">No rules yet. Add one below, or sort a small decision as “Programmed”.</p>
          ) : (
            <ul className="space-y-2">
              {rules.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 p-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{ruleText(r)}</p>
                    <p className="text-xs text-slate-400">Added {r.createdAt}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete rule"
                    className="px-2 text-lg text-slate-400 hover:text-rose-600"
                    onClick={() => update(rules.filter((x) => x.id !== r.id))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          {rules && rules.length > 0 && (
            <div className="mt-3">
              <CopyButton text={`📖 Our Team Rulebook\n${all}`} label="Copy rulebook for group chat" />
            </div>
          )}
        </Card>

        <Card>
          <H2 sub="Decisions about X: owner decides alone, limit €Y">Add a rule</H2>
          <div className="space-y-3">
            <Text label="Decisions about" value={topic} onChange={setTopic} placeholder="e.g. office supplies" />
            <div className="grid grid-cols-2 gap-2">
              <Text label="Owner" value={owner} onChange={setOwner} placeholder="Who decides?" />
              <Text label="Limit (€)" type="number" value={limit} onChange={setLimit} placeholder="50" />
            </div>
            <Button
              className="w-full"
              disabled={!topic.trim() || !owner.trim()}
              onClick={() => {
                setRules(addRule({ topic: topic.trim(), owner: owner.trim(), limit: Number(limit) || 0 }));
                setTopic("");
                setOwner("");
                setLimit("");
              }}
            >
              Add to rulebook
            </Button>
            <button
              type="button"
              className="w-full text-xs text-slate-500 underline"
              onClick={() => {
                if (confirm("Restore the 3 example rules? Your current rules will be replaced.")) update(exampleRules());
              }}
            >
              Restore example rules
            </button>
          </div>
        </Card>
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        All data in this app is invented example data.
      </footer>
    </div>
  );
}
