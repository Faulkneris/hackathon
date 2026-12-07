"use client";

export const STEPS = [
  { name: "Sort", term: "Programmed vs nonprogrammed · conditions" },
  { name: "Frame", term: "Rational model: alternatives" },
  { name: "Lenses", term: "Four lenses of decision making" },
  { name: "Blind round", term: "Nominal group technique" },
  { name: "Disagreement diagnosis", term: "Four lenses · weighted matrix" },
  { name: "Record", term: "Implement & evaluate" },
];

export function StepBar({ step, maxStep, go }: { step: number; maxStep: number; go: (s: number) => void }) {
  return (
    <nav aria-label="Steps" className="-mx-4 overflow-x-auto px-4 pb-1">
      <ol className="flex min-w-max gap-2">
        {STEPS.map((s, i) => {
          const active = i === step;
          const done = i < step;
          const reachable = i <= maxStep;
          return (
            <li key={s.name}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => go(i)}
                className={`w-36 rounded-xl border px-3 py-2 text-left ${
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : done
                      ? "border-brand-100 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-400"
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
