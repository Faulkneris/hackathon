import { adkarOf, founderLoad, founders, hires, isMeasurable, leadOf, multiBoss, neededStyle, pulseAverages, stuckAt } from "./calc";
import { PULSE } from "./theory";
import type { Team } from "./types";

export interface Signal {
  view: number; // 1..6
  count: number; // open issues
  value: string; // headline number
  label: string;
  detail: string;
}

export function health(t: Team): Signal[] {
  const fs = founders(t);
  const busiest = fs.reduce<{ name: string; hours: number }>(
    (b, f) => {
      const h = founderLoad(t, f).hours;
      return h > b.hours ? { name: f.name, hours: h } : b;
    },
    { name: "", hours: 0 },
  );
  const overloaded = fs.filter((f) => founderLoad(t, f).overloaded).length;
  const gaps = fs.reduce((a, f) => a + founderLoad(t, f).handOff.length, 0);
  const bosses = multiBoss(t).length;
  const noBoss = hires(t).filter((h) => h.reportsTo.length === 0).length;

  let krs = 0;
  let badKrs = 0;
  let noGoal = 0; // hires without a single Key Result
  for (const h of hires(t)) {
    const r = t.roles[h.id];
    if (!r || !r.krs.some((k) => k.trim())) noGoal++;
    if (!r) continue;
    for (const k of r.krs) {
      if (!k.trim()) continue;
      krs++;
      if (!isMeasurable(k)) badKrs++;
    }
  }

  const ledHires = hires(t).filter((h) => t.lead[h.id]);
  const mismatch = ledHires.filter((h) => neededStyle(leadOf(t, h.id)) !== leadOf(t, h.id).current).length;

  const p = pulseAverages(t);
  const stuck = hires(t).filter((h) => stuckAt(adkarOf(t, h.id)) >= 0).length;

  return [
    {
      view: 1,
      count: bosses + noBoss,
      value: `${t.people.length}`,
      label: "People",
      detail:
        bosses || noBoss
          ? [bosses && `${bosses} with two bosses`, noBoss && `${noBoss} without a manager`].filter(Boolean).join(" · ")
          : "Everyone has one boss",
    },
    {
      view: 2,
      count: overloaded + gaps,
      value: busiest.hours ? `${busiest.hours} h` : "—",
      label: "Busiest founder",
      detail: busiest.name ? `${busiest.name} · ${gaps} task${gaps === 1 ? "" : "s"} to hand off` : "Add founders",
    },
    {
      view: 3,
      count: badKrs + noGoal,
      value: krs ? `${krs - badKrs}/${krs}` : "—",
      label: "Measurable Key Results",
      detail:
        badKrs || noGoal
          ? [badKrs && `${badKrs} need a number and a date`, noGoal && `${noGoal} without a goal`].filter(Boolean).join(" · ")
          : "All measurable",
    },
    {
      view: 4,
      count: mismatch,
      value: ledHires.length ? `${ledHires.length - mismatch}/${ledHires.length}` : "—",
      label: "Leadership style fits",
      detail: mismatch ? `${mismatch} people led the wrong way` : "Every style fits",
    },
    {
      view: 5,
      // No answers yet is still open work: the step can't be "done" before anyone has answered.
      count: p.n === 0 ? (hires(t).length ? 1 : 0) : p.avgs[p.lowest] < 3 ? 1 : 0,
      value: p.n ? p.avgs[p.lowest].toFixed(1) : "—",
      label: "Lowest pulse score",
      detail: p.n ? `"${PULSE.statements[p.lowest].text}"` : "No answers yet",
    },
    {
      view: 6,
      count: stuck,
      value: `${stuck}`,
      label: "Stuck in the change",
      detail: stuck ? "people stuck on an ADKAR step" : "Everyone is on board",
    },
  ];
}
