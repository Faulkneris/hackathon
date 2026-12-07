"use client";

import { STEPS } from "@/lib/theory";

export function StepBar({ step, go }: { step: number; go: (s: number) => void }) {
  return (
    <nav aria-label="Steps" className="-mx-4 overflow-x-auto px-4 pb-1">
      <ol className="flex min-w-max gap-2">
        {STEPS.map((s, i) => {
          const active = i === step;
          const done = i < step;
          return (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => go(i)}
                className={`w-40 rounded-xl border px-3 py-2 text-left ${
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : done
                      ? "border-brand-100 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                <span className="block text-xs font-semibold">
                  {i + 1}. {s.name}
                </span>
                <span className={`block text-[10px] leading-tight ${active ? "text-brand-100" : ""}`}>{s.term}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
