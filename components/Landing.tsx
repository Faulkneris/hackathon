import Link from "next/link";
import { ArrowRight, Check, Compass, HeartPulse, Network, Route, Target, Users } from "lucide-react";
import { SIM, breakPoints, snapshot } from "@/lib/sim";
import { founderLoad, founders } from "@/lib/calc";
import { exampleTeam } from "@/lib/example";
import { Logo } from "./Outgrow";

// The pitch: what problem Outgrow solves, how, and where the course theory sits. Then: try it.
export default function Landing() {
  const team = exampleTeam();
  const mia = founders(team)
    .map((f) => ({ f, l: founderLoad(team, f) }))
    .sort((a, b) => b.l.hours - a.l.hours)[0];
  const miaAfter = mia.l.hours - mia.l.handOff.filter((x) => x.handTo).reduce((a, x) => a + x.hours, 0);
  const at = (n: number) => snapshot(n, "asis").hours;
  const bps = breakPoints();

  const steps = [
    {
      icon: Users,
      name: "Team",
      theory: "Fayol · unity of command",
      does: "Draws the org chart and flags anyone with two bosses.",
      get: "One manager per person.",
    },
    {
      icon: Network,
      name: "Hand off",
      theory: "Fayol · division of work & authority",
      does: "Lists every task the founders still do and who could take it.",
      get: "Founders under 50 h a week.",
    },
    {
      icon: Target,
      name: "Goals",
      theory: "OKRs",
      does: "Writes one objective per person and checks each Key Result has a number and a date.",
      get: "Everyone knows what “good” means.",
    },
    {
      icon: Compass,
      name: "Leadership",
      theory: "Situational leadership (Hersey & Blanchard)",
      does: "Rates each hire’s skill and motivation and recommends a style: direct, coach, support or delegate.",
      get: "Each person led the way they need.",
    },
    {
      icon: HeartPulse,
      name: "Pulse",
      theory: "Hawthorne studies → psychological safety",
      does: "Each hire answers 5 private questions on the phone; founders see only the averages.",
      get: "Problems heard before people quit.",
    },
    {
      icon: Route,
      name: "Change plan",
      theory: "Lewin · Kotter · ADKAR",
      does: "Puts every fix in the right order and shows who is not on board yet.",
      get: "A plan to paste into the team chat.",
    },
  ];

  const cta = (big?: boolean) => (
    <Link
      href="/app"
      className={`inline-flex items-center justify-center gap-2 rounded-[12px] bg-key font-semibold text-keyfg transition hover:opacity-90 ${big ? `h-12 px-6 text-[length:calc(16px*var(--fs))]` : `h-10 px-4 text-[length:calc(14px*var(--fs))]`}`}
    >
      Try Outgrow <ArrowRight size={big ? 18 : 16} />
    </Link>
  );

  return (
    <div className="min-h-screen bg-bg text-fg">
      {/* Nav */}
      <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between px-5 py-3">
          <span className="flex items-center gap-2">
            <Logo />
            <span className={`text-[length:calc(16px*var(--fs))] font-semibold tracking-[-0.02em]`}>Outgrow</span>
          </span>
          <nav className={`flex items-center gap-5 text-[length:calc(14px*var(--fs))] text-muted`}>
            <a href="#problem" className="hidden hover:text-fg sm:inline">
              Problem
            </a>
            <a href="#how" className="hidden hover:text-fg sm:inline">
              How it works
            </a>
            <a href="#example" className="hidden hover:text-fg sm:inline">
              Example
            </a>
            {cta()}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-5">
        {/* Hero */}
        <section className="py-16 sm:py-24">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-accentfg`}>
            For start-ups growing from 5 to 25 people
          </p>
          <h1
            className={`mt-3 max-w-[820px] text-[length:calc(40px*var(--fs))] font-semibold leading-[1.03] tracking-[-0.04em] sm:text-[length:calc(64px*var(--fs))]`}
          >
            Stop being the bottleneck.
          </h1>
          <p className={`mt-5 max-w-[680px] text-[length:calc(19px*var(--fs))] leading-relaxed text-muted`}>
            Outgrow tells every hire <b className="text-fg">who their boss is</b>, <b className="text-fg">what their goal is</b> and{" "}
            <b className="text-fg">what they decide alone</b>, so the founders get their week back and the team keeps growing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {cta(true)}
            <a
              href="#how"
              className={`inline-flex h-12 items-center rounded-[12px] border border-line bg-surface px-6 text-[length:calc(16px*var(--fs))] font-semibold hover:bg-surface2`}
            >
              How it works
            </a>
          </div>
        </section>

        {/* Problem */}
        <section id="problem" className="scroll-mt-20 border-t border-line py-16">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-bad`}>The problem</p>
          <h2 className={`mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-semibold leading-tight tracking-[-0.03em]`}>
            At 5 people, everyone just asks the founders. At 25, that breaks.
          </h2>
          <p className={`mt-4 max-w-[720px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted`}>
            Every new hire adds questions, decisions and approvals that land on the founders. The founders drown, and the mostly Gen Z team gets unclear roles,
            mixed orders from two bosses and almost no feedback. Good people leave.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { n: 5, h: at(5), t: "Busy but fine" },
              { n: 12, h: at(12), t: "Over the 50 h limit" },
              { n: 25, h: at(25), t: "Nothing moves without a founder" },
            ].map((x) => (
              <div key={x.n} className="rounded-[18px] border border-line bg-surface p-5">
                <p className={`text-[length:calc(13px*var(--fs))] text-muted`}>At {x.n} people, the busiest founder works</p>
                <p className={`num mt-2 text-[length:calc(44px*var(--fs))] font-semibold leading-none tracking-[-0.04em] ${x.h > SIM.limit ? "text-bad" : ""}`}>
                  {x.h} h
                </p>
                <p className={`mt-2 text-[length:calc(14px*var(--fs))] font-medium ${x.h > SIM.limit ? "text-bad" : "text-good"}`}>{x.t}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-[18px] border border-line bg-surface p-5">
            <p className={`text-[length:calc(15px*var(--fs))] font-semibold`}>What breaks, and when</p>
            <ol className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {bps.map((b) => (
                <li key={b.id} className="flex gap-3">
                  <span className={`num w-10 shrink-0 text-[length:calc(15px*var(--fs))] font-semibold text-bad`}>{b.at}</span>
                  <span>
                    <span className={`block text-[length:calc(15px*var(--fs))] font-medium`}>{b.title}</span>
                    <span className={`block text-[length:calc(13px*var(--fs))] text-muted`}>{b.symptom}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className={`mt-4 text-[length:calc(12px*var(--fs))] text-faint`}>
              Numbers are people on the team. From Outgrow’s growth model: 3 founders, 2 h a week per direct report.
            </p>
          </div>
        </section>

        {/* How */}
        <section id="how" className="scroll-mt-20 border-t border-line py-16">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-accentfg`}>How Outgrow works</p>
          <h2 className={`mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-semibold leading-tight tracking-[-0.03em]`}>
            Six short steps. Each one is a management model from the course.
          </h2>
          <p className={`mt-4 max-w-[720px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted`}>
            You enter your team once. Outgrow finds the problems, suggests the fix, and you apply it with one click.
          </p>
          <ol className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.name} className="flex flex-col rounded-[18px] border border-line bg-surface p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-accentsoft text-accentfg">
                    <s.icon size={19} />
                  </span>
                  <span>
                    <span className={`block text-[length:calc(16px*var(--fs))] font-semibold`}>
                      {i + 1}. {s.name}
                    </span>
                    <span className={`block text-[length:calc(12px*var(--fs))] font-medium text-accentfg`}>{s.theory}</span>
                  </span>
                </div>
                <p className={`mt-4 flex-1 text-[length:calc(14px*var(--fs))] leading-snug text-muted`}>{s.does}</p>
                <p className={`mt-4 flex items-center gap-2 text-[length:calc(14px*var(--fs))] font-medium text-good`}>
                  <Check size={16} /> {s.get}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Example */}
        <section id="example" className="scroll-mt-20 border-t border-line py-16">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-good`}>Example</p>
          <h2 className={`mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-semibold leading-tight tracking-[-0.03em]`}>
            {team.company}: {team.people.length} people, 3 founders, one exhausted CEO.
          </h2>
          <div className="mt-8 grid items-center gap-6 rounded-[18px] border border-line bg-surface p-6 md:grid-cols-[auto_1fr]">
            <div className="flex items-center gap-5">
              <div>
                <p className={`text-[length:calc(13px*var(--fs))] text-muted`}>{mia.f.name} today</p>
                <p className={`num text-[length:calc(56px*var(--fs))] font-semibold leading-none tracking-[-0.04em] text-bad`}>{mia.l.hours} h</p>
              </div>
              <ArrowRight size={30} className="text-faint" />
              <div>
                <p className={`text-[length:calc(13px*var(--fs))] text-muted`}>After Outgrow</p>
                <p className={`num text-[length:calc(56px*var(--fs))] font-semibold leading-none tracking-[-0.04em] text-good`}>{miaAfter} h</p>
              </div>
            </div>
            <ul className={`space-y-2 text-[length:calc(15px*var(--fs))] md:border-l md:border-line md:pl-6`}>
              <li>
                <b>{mia.l.handOff.length} tasks</b> handed to hires, like social media, customer DMs and invoices
              </li>
              <li>
                <b>Leo</b> stops taking orders from two founders
              </li>
              <li>
                Every hire gets <b>a goal with a number and a date</b>
              </li>
              <li>
                A <b>change plan</b> in the right order, ready to share
              </li>
            </ul>
          </div>
          <p className={`mt-3 text-[length:calc(12px*var(--fs))] text-faint`}>Loopa and its team are invented example data.</p>
        </section>

        {/* Final CTA */}
        <section className="border-t border-line py-20 text-center">
          <h2 className={`mx-auto max-w-[640px] text-[length:calc(36px*var(--fs))] font-semibold leading-tight tracking-[-0.03em]`}>See it in action.</h2>
          <p className={`mx-auto mt-4 max-w-[560px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted`}>
            Outgrow opens with the Loopa example already loaded. Hand off Mia’s tasks and watch her hours drop. It takes about two minutes.
          </p>
          <div className="mt-8">{cta(true)}</div>
          <p className={`mt-3 text-[length:calc(13px*var(--fs))] text-faint`}>Free, no sign-up, runs in the browser. Data stays on your device.</p>
        </section>
      </main>

      <footer className="border-t border-line py-6">
        <p className={`mx-auto max-w-[1080px] px-5 text-[length:calc(12px*var(--fs))] text-faint`}>
          Outgrow · ISM University of Management and Economics · MNG296 hackathon, challenge E3
        </p>
      </footer>
    </div>
  );
}
