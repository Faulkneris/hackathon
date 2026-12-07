"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, Compass, HeartPulse, Network, Route, Target, Users } from "lucide-react";
import { SIM, breakPoints, snapshot } from "@/lib/sim";
import { founderLoad, founders } from "@/lib/calc";
import { exampleTeam } from "@/lib/example";
import { Logo } from "./Outgrow";
import { TeamField } from "./TeamField";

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
      className={`inline-flex items-center justify-center gap-2 rounded-[12px] bg-key font-semibold text-keyfg shadow-[inset_0_1px_0_rgba(255,255,255,.6)] transition-colors hover:bg-white ${big ? `h-12 px-6 text-[length:calc(16px*var(--fs))]` : `h-10 px-4 text-[length:calc(14px*var(--fs))]`}`}
    >
      Try Outgrow <ArrowRight size={big ? 18 : 16} />
    </Link>
  );

  return (
    <div className="min-h-screen bg-bg text-fg" style={DARK}>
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
      <section ref={story.ref} className="relative h-[320vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <TeamField progress={story.value} className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_45%,rgb(8_9_10/.85),transparent_70%)]" />
          <div
            className="relative mx-auto flex h-full max-w-[1080px] flex-col justify-start px-5 pt-[108px] lg:justify-center lg:pt-0"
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
              <p className={`mt-5 max-w-[540px] text-[length:calc(19px*var(--fs))] leading-relaxed text-muted`}>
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
            <div>
              <dt className="inline">mode </dt>
              <dd className="inline text-fg">{re > 0.05 ? "with outgrow" : "as-is"}</dd>
            </div>
          </dl>

          {/* Scene caption */}
          <p
            aria-live="polite"
            className={`absolute inset-x-5 bottom-10 mx-auto max-w-[760px] text-center text-[length:calc(22px*var(--fs))] font-[550] leading-snug tracking-[-0.02em] transition-colors duration-500 sm:text-[length:calc(30px*var(--fs))] ${scene.tone}`}
          >
            {scene.text}
          </p>
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/[.06]">
            <div className="h-full bg-white/40" style={{ width: `${sp * 100}%` }} />
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1080px] px-5">
        {/* Problem */}
        <section id="problem" className="scroll-mt-20 border-t border-line py-24">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-bad`}>The problem</p>
          <h2 className={`mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-[550] leading-tight tracking-[-0.035em]`}>
            At 5 people, everyone just asks the founders. At 25, that breaks.
          </h2>
          <LitText
            className="mt-8 max-w-[900px] text-[length:calc(26px*var(--fs))] font-[500] leading-[1.25] tracking-[-0.02em] sm:text-[length:calc(36px*var(--fs))]"
            text="Every new hire adds questions, decisions and approvals that land on the founders. The founders drown, and the mostly Gen Z team gets unclear roles, mixed orders from two bosses and almost no feedback. Good people leave."
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { n: 5, h: at(5), t: "Busy but fine" },
              { n: 12, h: at(12), t: "Over the 50 h limit" },
              { n: 25, h: at(25), t: "Nothing moves without a founder" },
            ].map((x) => (
              <div key={x.n} className="rounded-[18px] border border-white/[.08] bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,.04)] p-5">
                <p className={`text-[length:calc(13px*var(--fs))] text-muted`}>At {x.n} people, the busiest founder works</p>
                <p className={`num mt-2 text-[length:calc(44px*var(--fs))] font-semibold leading-none tracking-[-0.04em] ${x.h > SIM.limit ? "text-bad" : ""}`}>
                  {x.h} h
                </p>
                <p className={`mt-2 text-[length:calc(14px*var(--fs))] font-medium ${x.h > SIM.limit ? "text-bad" : "text-good"}`}>{x.t}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-[18px] border border-white/[.08] bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,.04)] p-5">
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
        <section id="how" className="scroll-mt-20 border-t border-line py-24">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-accentfg`}>How Outgrow works</p>
          <h2 className={`mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-[550] leading-tight tracking-[-0.035em]`}>
            Six short steps. Each one is a management model from the course.
          </h2>
          <p className={`mt-4 max-w-[720px] text-[length:calc(17px*var(--fs))] leading-relaxed text-muted`}>
            You enter your team once. Outgrow finds the problems, suggests the fix, and you apply it with one click.
          </p>
          <ol className="mt-12 border-b border-white/[.08]">
            {steps.map((s, i) => (
              <li
                key={s.name}
                className="group grid gap-3 border-t border-white/[.08] py-7 transition-colors hover:bg-white/[.02] md:grid-cols-[88px_minmax(0,1.1fr)_minmax(0,1fr)] md:gap-8"
              >
                <span className="num font-mono text-[length:calc(13px*var(--fs))] text-faint">0{i + 1}</span>
                <span>
                  <span className="flex items-center gap-3 text-[length:calc(28px*var(--fs))] font-[550] leading-none tracking-[-0.03em] sm:text-[length:calc(36px*var(--fs))]">
                    {s.name}
                    <s.icon size={20} className="text-faint transition-colors group-hover:text-fg" aria-hidden />
                  </span>
                  <span className="mt-2 block text-[length:calc(13px*var(--fs))] font-medium text-faint">{s.theory}</span>
                </span>
                <span>
                  <span className="block text-[length:calc(15px*var(--fs))] leading-snug text-muted">{s.does}</span>
                  <span className="mt-2 flex items-center gap-2 text-[length:calc(15px*var(--fs))] font-medium text-good">
                    <Check size={16} /> {s.get}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Example */}
        <section id="example" className="scroll-mt-20 border-t border-line py-24">
          <p className={`text-[length:calc(13px*var(--fs))] font-semibold uppercase tracking-[0.08em] text-good`}>Example</p>
          <h2 className={`mt-2 max-w-[760px] text-[length:calc(32px*var(--fs))] font-[550] leading-tight tracking-[-0.035em]`}>
            {team.company}: {team.people.length} people, 3 founders, one exhausted CEO.
          </h2>
          <div className="mt-8 grid items-center gap-6 rounded-[18px] border border-white/[.08] bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,.04)] p-6 md:grid-cols-[auto_1fr]">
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
        <section className="border-t border-line py-32 text-center">
          <h2
            className={`mx-auto max-w-[800px] text-[length:calc(48px*var(--fs))] font-[550] leading-none tracking-[-0.045em] sm:text-[length:calc(88px*var(--fs))]`}
          >
            See it in action.
          </h2>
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
