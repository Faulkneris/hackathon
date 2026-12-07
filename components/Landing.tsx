"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, Compass, HeartPulse, Network, Route, Target, Users } from "lucide-react";
import { SIM, breakPoints, snapshot } from "@/lib/sim";
import { founderLoad, founders } from "@/lib/calc";
import { exampleTeam } from "@/lib/example";
import { Logo } from "./Outgrow";
import { TeamField } from "./TeamField";
import { AmbientField, MiniGoal, MiniHandoff, MiniOrg, MiniPhases, MiniPulse, MiniStyles, Reveal, WeekBars, useCount, useInView } from "./LandingVisuals";
import type { BreakPoint } from "@/lib/sim";

// Premium dark, always (design-engine dark recipe): near-black canvas, white tiers, hairlines, one red for "overloaded".
const DARK = {
  "--bg": "8 9 10",
  "--surface": "14 15 16",
  "--surface2": "22 23 24",
  "--line": "34 35 38",
  "--fg": "247 248 248",
  "--muted": "138 143 152",
  "--faint": "98 102 109",
  "--accent": "229 229 230",
  "--accentsoft": "24 25 27",
  "--accentfg": "208 214 224",
  "--bad": "255 92 80",
  "--badsoft": "40 14 12",
  "--good": "126 224 168",
  "--goodsoft": "14 36 24",
  "--key": "229 229 230",
  "--keyfg": "8 9 10",
  colorScheme: "dark",
} as CSSProperties;

const clamp = (x: number) => Math.max(0, Math.min(1, x));

// Scroll progress (0..1) of a tall section as it passes under a sticky stage.
function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const value = useRef(0);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const v = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      value.current = v;
      setP(Math.round(v * 200) / 200);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return { ref, value, p };
}

// A paragraph that lights up word by word as it scrolls through the viewport.
function LitText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const words = [...el.querySelectorAll<HTMLSpanElement>("span")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const read = () => {
      const r = el.getBoundingClientRect();
      const v = still ? 1 : clamp((window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.35));
      const lit = v * words.length;
      words.forEach((w, i) => (w.style.opacity = String(0.22 + 0.78 * clamp(lit - i))));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="transition-opacity duration-150">
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

// The pitch: what problem Outgrow solves, how, and where the course theory sits. Then: try it.
export default function Landing() {
  const team = exampleTeam();
  const mia = founders(team)
    .map((f) => ({ f, l: founderLoad(team, f) }))
    .sort((a, b) => b.l.hours - a.l.hours)[0];
  const miaAfter = mia.l.hours - mia.l.handOff.filter((x) => x.handTo).reduce((a, x) => a + x.hours, 0);
  const at = (n: number) => snapshot(n, "asis").hours;
  const bps = breakPoints();

  // Hero story: the team grows 5 -> 25 (founders overload), then Outgrow rewires it.
  const story = useScrollProgress<HTMLElement>();
  const done = useRef(1);
  const sp = story.p;
  const grow = clamp(sp / 0.55);
  const re = clamp((sp - 0.62) / 0.3);
  const n = Math.round(5 + 20 * (grow * grow * (3 - 2 * grow)));
  const hoursNow = Math.round(at(n) + (snapshot(25, "outgrow").hours - at(n)) * (re * re * (3 - 2 * re)));
  const scene =
    sp < 0.08
      ? { text: "Scroll to grow the team", tone: "text-faint" }
      : sp < 0.3
        ? { text: "Every new hire asks a founder.", tone: "text-fg" }
        : sp < 0.48
          ? { text: "Past 50 hours, the founders become the bottleneck.", tone: "text-bad" }
          : sp < 0.62
            ? { text: "Some hires now answer to two bosses.", tone: "text-bad" }
            : sp < 0.9
              ? { text: "Outgrow rewires it: one boss each, team leads, decisions handed down.", tone: "text-fg" }
              : { text: "The founders get their week back.", tone: "text-good" };

  const steps = [
    {
      icon: Users,
      name: "Team",
      visual: <MiniOrg />,
      theory: "Fayol · unity of command",
      does: "Draws the org chart and flags anyone with two bosses.",
      get: "One manager per person.",
    },
    {
      icon: Network,
      name: "Hand off",
      visual: <MiniHandoff />,
      theory: "Fayol · division of work & authority",
      does: "Lists every task the founders still do and who could take it.",
      get: "Founders under 50 h a week.",
    },
    {
      icon: Target,
      name: "Goals",
      visual: <MiniGoal />,
      theory: "OKRs",
      does: "Writes one objective per person and checks each Key Result has a number and a date.",
      get: "Everyone knows what “good” means.",
    },
    {
      icon: Compass,
      name: "Leadership",
      visual: <MiniStyles />,
      theory: "Situational leadership (Hersey & Blanchard)",
      does: "Rates each hire’s skill and motivation and recommends a style: direct, coach, support or delegate.",
      get: "Each person led the way they need.",
    },
    {
      icon: HeartPulse,
      name: "Pulse",
      visual: <MiniPulse />,
      theory: "Hawthorne studies → psychological safety",
      does: "Each hire answers 5 private questions on the phone; founders see only the averages.",
      get: "Problems heard before people quit.",
    },
    {
      icon: Route,
      name: "Change plan",
      visual: <MiniPhases />,
      theory: "Lewin · Kotter · ADKAR",
      does: "Puts every fix in the right order and shows who is not on board yet.",
      get: "A plan to paste into the team chat.",
    },
  ];

  const cta = (big?: boolean) => (
    <Link
      href="/app"
      className={`inline-flex items-center justify-center gap-2 rounded-[12px] bg-key font-semibold text-keyfg shadow-[inset_0_1px_0_rgba(255,255,255,.6)] transition-colors hover:bg-white ${big ? `h-12 px-6 text-[length:calc(16px*var(--fs))]` : `h-10 px-4 text-[length:calc(14px*var(--fs))]`}`}
    >
      Try Outgrow <ArrowRight size={big ? 18 : 16} />
    </Link>
  );

  return (
    <div className="relative min-h-screen bg-bg text-fg" style={DARK}>
      <AmbientField />
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[.06] bg-bg/60 backdrop-blur-xl">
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

      {/* Hero: pinned stage, the team grows under the headline */}
      <section ref={story.ref} className="relative z-10 h-[320vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <TeamField progress={story.value} className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_45%,rgb(8_9_10/.85),transparent_70%)]" />
          <div
            className="relative mx-auto flex h-full max-w-[1080px] flex-col justify-start px-5 pt-[118px] sm:pt-[108px] lg:justify-center lg:pt-0"
            style={{ opacity: 1 - clamp((sp - 0.04) / 0.12) * 0.82, transform: `translateY(${-clamp(sp / 0.2) * 24}px)` }}
          >
            <div className="max-w-[600px]">
              <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-accentfg`}>
                For start-ups growing from 5 to 25 people
              </p>
              <h1
                className={`mt-3 max-w-[600px] text-[length:calc(40px*var(--fs))] font-[550] leading-[0.98] tracking-[-0.045em] sm:text-[length:calc(72px*var(--fs))]`}
              >
                Stop being the bottleneck.
              </h1>
              <p className="mt-4 max-w-[540px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted sm:mt-5 sm:text-[length:calc(19px*var(--fs))]">
                Outgrow tells every hire <b className="text-fg">who their boss is</b>, <b className="text-fg">what their goal is</b> and{" "}
                <b className="text-fg">what they decide alone</b>, so the founders get their week back and the team keeps growing.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                {cta(true)}
                <a
                  href="#how"
                  className={`inline-flex h-12 items-center rounded-[12px] border border-line bg-surface px-6 text-[length:calc(16px*var(--fs))] font-semibold hover:bg-surface2`}
                >
                  How it works
                </a>
              </div>
            </div>
          </div>

          {/* Telemetry readout */}
          <dl className="num absolute left-5 right-5 top-[68px] flex flex-wrap gap-x-4 gap-y-1 font-mono sm:left-auto sm:top-20 sm:block sm:space-y-1 sm:text-right text-[length:calc(11px*var(--fs))] uppercase tracking-[0.06em] text-faint">
            <div>
              <dt className="inline">team </dt>
              <dd className="inline text-fg">{n} people</dd>
            </div>
            <div>
              <dt className="inline">busiest founder </dt>
              <dd className={`inline ${hoursNow > SIM.limit ? "text-bad" : "text-good"}`}>{hoursNow} h/wk</dd>
            </div>
            <div className="hidden sm:block">
              <dt className="inline">mode </dt>
              <dd className="inline text-fg">{re > 0.05 ? "with outgrow" : "as-is"}</dd>
            </div>
          </dl>

          {/* Scene caption */}
          <p
            aria-live="polite"
            className={`absolute inset-x-5 bottom-6 mx-auto max-w-[760px] text-center text-[length:calc(19px*var(--fs))] sm:bottom-10 sm:text-[length:calc(22px*var(--fs))] font-[550] leading-snug tracking-[-0.02em] transition-colors duration-500 sm:text-[length:calc(30px*var(--fs))] ${scene.tone}`}
          >
            {scene.text}
          </p>
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/[.06]">
            <div className="h-full bg-white/40" style={{ width: `${sp * 100}%` }} />
          </div>
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-[1080px] px-5">
        {/* Problem */}
        <section id="problem" className="scroll-mt-20 py-24">
          <Reveal>
            <p className="text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-bad">The problem</p>
            <h2 className="mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-[550] leading-tight tracking-[-0.035em]">
              At 5 people, everyone just asks the founders. At 25, that breaks.
            </h2>
          </Reveal>
          <div className="relative mt-8 overflow-hidden rounded-[22px] border border-white/[.08] bg-surface/80 shadow-[inset_0_1px_0_rgba(255,255,255,.05),0_24px_60px_-30px_rgba(0,0,0,.8)] backdrop-blur-sm p-6 sm:p-10">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.09)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(80%_90%_at_85%_100%,#000,transparent_70%)]" />
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(255,92,80,.14),transparent)]" />
            <LitText
              className="relative max-w-[880px] text-[length:calc(24px*var(--fs))] font-[500] leading-[1.25] tracking-[-0.02em] sm:text-[length:calc(34px*var(--fs))]"
              text="Every new hire adds questions, decisions and approvals that land on the founders. The founders drown, and the mostly Gen Z team gets unclear roles, mixed orders from two bosses and almost no feedback. Good people leave."
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { n: 5, h: at(5), t: "Busy but fine" },
              { n: 12, h: at(12), t: "Over the 50 h limit" },
              { n: 25, h: at(25), t: "Nothing moves without a founder" },
            ].map((x, i) => (
              <Reveal key={x.n} delay={i * 120}>
                <StatCard n={x.n} h={x.h} t={x.t} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-4">
            <Breaks bps={bps} />
          </Reveal>
        </section>

        {/* How */}
        <section id="how" className="scroll-mt-20 py-24">
          <Reveal>
            <p className="text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-accentfg">How Outgrow works</p>
            <h2 className="mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-[550] leading-tight tracking-[-0.035em]">
              Six short steps. Each one is a management model from the course.
            </h2>
            <p className="mt-4 max-w-[720px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted">
              You enter your team once. Outgrow finds the problems, suggests the fix, and you apply it with one click.
            </p>
          </Reveal>
          <ol className="mt-10 grid gap-4 lg:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.name} className={[0, 3, 5].includes(i) ? "lg:col-span-2" : ""}>
                <Reveal delay={(i % 3) * 100} className="h-full">
                  <div className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[.08] bg-surface/80 shadow-[inset_0_1px_0_rgba(255,255,255,.05),0_24px_60px_-30px_rgba(0,0,0,.8)] backdrop-blur-sm transition-colors hover:border-white/[.16]">
                    <div className="relative flex min-h-[150px] items-center justify-center border-b border-white/[.06] bg-[linear-gradient(180deg,rgba(255,255,255,.03),transparent)] p-5">
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.06)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(#000,transparent)]" />
                      <div className={`relative w-full ${[0, 3, 5].includes(i) ? "max-w-[360px]" : "max-w-[260px]"}`}>{s.visual}</div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[length:calc(24px*var(--fs))] font-[550] tracking-[-0.03em]">{s.name}</span>
                        <span className="num font-mono text-[length:calc(12px*var(--fs))] text-faint">0{i + 1}</span>
                      </div>
                      <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/[.06] px-2.5 py-1 text-[length:calc(12px*var(--fs))] font-medium text-accentfg">
                        <s.icon size={13} aria-hidden /> {s.theory}
                      </span>
                      <p className="mt-3 flex-1 text-[length:calc(14px*var(--fs))] leading-snug text-muted">{s.does}</p>
                      <p className="mt-3 flex items-center gap-2 text-[length:calc(14px*var(--fs))] font-medium text-good">
                        <Check size={15} /> {s.get}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {/* Example */}
        <section id="example" className="scroll-mt-20 py-24">
          <Reveal>
            <p className="text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-good">Example</p>
            <h2 className="mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-[550] leading-tight tracking-[-0.035em]">
              {team.company}: {team.people.length} people, 3 founders, one exhausted CEO.
            </h2>
          </Reveal>
          <ExampleBox name={mia.f.name} before={mia.l.hours} after={miaAfter} tasks={mia.l.handOff.length} />
          <p className="mt-3 text-[length:calc(12px*var(--fs))] text-faint">Loopa and its team are invented example data.</p>
        </section>
      </main>

      {/* Final CTA: the rewired team glows behind it */}
      <section className="relative z-10 overflow-hidden border-t border-white/[.06] py-40 text-center">
        <TeamField progress={done} centered className="absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_40%_at_50%_50%,rgb(8_9_10/.9),transparent)]" />
        <Reveal className="relative px-5">
          <h2 className="mx-auto max-w-[800px] text-[length:calc(48px*var(--fs))] font-[550] leading-none tracking-[-0.045em] sm:text-[length:calc(88px*var(--fs))]">
            See it in action.
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted">
            Outgrow opens with the Loopa example already loaded. Hand off Mia’s tasks and watch her hours drop. It takes about two minutes.
          </p>
          <div className="mt-8">{cta(true)}</div>
          <p className="mt-3 text-[length:calc(13px*var(--fs))] text-faint">Free, no sign-up, runs in the browser. Data stays on your device.</p>
        </Reveal>
      </section>

      <footer className="relative z-10 border-t border-white/[.06] py-6">
        <p className={`mx-auto max-w-[1080px] px-5 text-[length:calc(12px*var(--fs))] text-faint`}>
          Outgrow · ISM University of Management and Economics · MNG296 hackathon, challenge E3
        </p>
      </footer>
    </div>
  );
}

const BOX =
  "rounded-[22px] border border-white/[.08] bg-surface/80 shadow-[inset_0_1px_0_rgba(255,255,255,.05),0_24px_60px_-30px_rgba(0,0,0,.8)] backdrop-blur-sm";

function StatCard({ n, h, t }: { n: number; h: number; t: string }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.4);
  const v = useCount(40, h, seen);
  const bad = h > SIM.limit;
  return (
    <div ref={ref} className={`relative overflow-hidden ${BOX} p-5`}>
      {bad && (
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(255,92,80,.16),transparent)]" />
      )}
      <div className="flex items-center justify-between">
        <p className="text-[length:calc(13px*var(--fs))] text-muted">At {n} people, the busiest founder works</p>
      </div>
      <p className={`num mt-2 text-[length:calc(44px*var(--fs))] font-semibold leading-none tracking-[-0.04em] ${bad ? "text-bad" : ""}`}>{v} h</p>
      <WeekBars hours={h} on={seen} bad={bad} />
      <p className={`mt-3 text-[length:calc(14px*var(--fs))] font-medium ${bad ? "text-bad" : "text-good"}`}>{t}</p>
    </div>
  );
}

function Breaks({ bps }: { bps: BreakPoint[] }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.3);
  const pos = (n: number) => `${((n - 5) / 20) * 100}%`;
  return (
    <div ref={ref} className={`${BOX} p-5 sm:p-7`}>
      <p className="text-[length:calc(15px*var(--fs))] font-semibold">What breaks, and when</p>
      {/* 5 -> 25 track */}
      <div className="relative mx-2 mb-2 mt-12 h-10 sm:mt-10">
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
        <div
          className="absolute left-0 top-1/2 h-px bg-gradient-to-r from-white/50 via-bad to-bad transition-[width] duration-[1600ms] ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{ width: seen ? "100%" : "0%" }}
        />
        {[5, 25].map((n) => (
          <span
            key={n}
            className="num absolute top-full -translate-x-1/2 pt-1 font-mono text-[length:calc(11px*var(--fs))] text-faint"
            style={{ left: pos(n) }}
          >
            {n}
          </span>
        ))}
        {bps.map((b, i) => (
          <span
            key={b.id}
            className={`absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-all duration-500 ${seen ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
            style={{ left: pos(b.at), transitionDelay: `${300 + i * 180}ms` }}
          >
            {/* phones: close break points would collide, so every other label sits one row higher */}
            <span
              className={`num absolute font-mono text-[length:calc(11px*var(--fs))] font-semibold text-bad ${i % 2 ? "-top-10 sm:-top-6" : "-top-6"}`}
            >
              {b.at}
            </span>
            <span className="h-3 w-3 rounded-full border-2 border-bad bg-bg shadow-[0_0_0_4px_rgba(255,92,80,.12)]" />
          </span>
        ))}
      </div>
      <ol className="mt-8 grid gap-3 sm:grid-cols-2">
        {bps.map((b) => (
          <li key={b.id} className="flex gap-3 rounded-[14px] bg-white/[.03] p-3 ring-1 ring-white/[.05]">
            <span className="num w-8 shrink-0 text-[length:calc(15px*var(--fs))] font-semibold text-bad">{b.at}</span>
            <span>
              <span className="block text-[length:calc(15px*var(--fs))] font-medium">{b.title}</span>
              <span className="block text-[length:calc(13px*var(--fs))] text-muted">{b.symptom}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[length:calc(12px*var(--fs))] text-faint">
        Numbers are people on the team. From Outgrow’s growth model: 3 founders, 2 h a week per direct report.
      </p>
    </div>
  );
}

function ExampleBox({ name, before, after, tasks }: { name: string; before: number; after: number; tasks: number }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.4);
  const v = useCount(before, after, seen, 2200);
  const pct = (x: number) => `${(x / 75) * 100}%`;
  return (
    <div ref={ref} className={`relative mt-8 overflow-hidden ${BOX}`}>
      <div
        className="pointer-events-none absolute -left-20 top-0 h-full w-[60%] transition-[background] duration-[2200ms]"
        style={{ background: `radial-gradient(closest-side, ${seen ? "rgba(126,224,168,.10)" : "rgba(255,92,80,.14)"}, transparent)` }}
      />
      <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
        <div>
          <div className="flex items-end gap-5">
            <div>
              <p className="text-[length:calc(13px*var(--fs))] text-muted">{name} today</p>
              <p className="num text-[length:calc(56px*var(--fs))] font-semibold leading-none tracking-[-0.04em] text-bad">{before} h</p>
            </div>
            <ArrowRight size={28} className="mb-3 text-faint" />
            <div>
              <p className="text-[length:calc(13px*var(--fs))] text-muted">After Outgrow</p>
              <p
                className={`num text-[length:calc(56px*var(--fs))] font-semibold leading-none tracking-[-0.04em] ${v <= SIM.limit ? "text-good" : "text-bad"}`}
              >
                {v} h
              </p>
            </div>
          </div>
          {/* her week, shrinking under the 50 h line */}
          <div className="relative mt-6 h-3 rounded-full bg-white/[.06]">
            <div
              className={`absolute inset-y-0 left-0 rounded-full transition-colors duration-700 ${v <= SIM.limit ? "bg-good" : "bg-bad"}`}
              style={{ width: pct(v) }}
            />
            <span className="absolute -top-1.5 h-6 w-px bg-white/50" style={{ left: pct(SIM.limit) }} />
            <span
              className="absolute -top-6 -translate-x-1/2 font-mono text-[length:calc(10px*var(--fs))] uppercase text-faint"
              style={{ left: pct(SIM.limit) }}
            >
              50 h limit
            </span>
          </div>
        </div>
        <ul className="space-y-2 text-[length:calc(15px*var(--fs))] md:border-l md:border-white/[.08] md:pl-8">
          {[
            <>
              <b>{tasks} tasks</b> handed to hires, like social media, customer DMs and invoices
            </>,
            <>
              <b>Leo</b> stops taking orders from two founders
            </>,
            <>
              Every hire gets <b>a goal with a number and a date</b>
            </>,
            <>
              A <b>change plan</b> in the right order, ready to share
            </>,
          ].map((x, i) => (
            <li
              key={i}
              className={`flex gap-3 rounded-[12px] bg-white/[.03] px-3 py-2.5 ring-1 ring-white/[.05] transition-all duration-500 ${seen ? "translate-x-0 opacity-100" : "translate-x-3 opacity-0"}`}
              style={{ transitionDelay: `${400 + i * 250}ms` }}
            >
              <Check size={16} className="mt-0.5 shrink-0 text-good" />
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
