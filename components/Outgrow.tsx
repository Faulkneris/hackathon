"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Compass, HeartPulse, LayoutGrid, Maximize2, Minimize2, Moon, Network, Route, Sun, Target, Users } from "lucide-react";
import { APP } from "@/lib/theory";
import { blankTeam, exampleTeam } from "@/lib/example";
import { health } from "@/lib/health";
import type { Team } from "@/lib/types";
import { Overview } from "./Overview";
import { TeamStep } from "./steps/TeamStep";
import { StructureStep } from "./steps/StructureStep";
import { RolesStep } from "./steps/RolesStep";
import { LeadershipStep } from "./steps/LeadershipStep";
import { PulseStep } from "./steps/PulseStep";
import { ChangeStep } from "./steps/ChangeStep";
import { Button } from "./ui";

// Progress lives only in this browser tab: a refresh keeps it, every new visit starts clean
// on "The problem" with the example loaded (so a reviewer never sees steps already ticked).
const KEY = "outgrow-v5";

export const VIEWS = [
  { name: "The problem", term: "", icon: LayoutGrid, ask: "" },
  { name: "Team", term: "Fayol: one boss each", icon: Users, ask: "Who reports to whom?" },
  { name: "Hand off", term: "Fayol: division of work", icon: Network, ask: "What can founders let go?" },
  { name: "Goals", term: "OKRs", icon: Target, ask: "Does everyone know their goal?" },
  { name: "Leadership", term: "Situational leadership", icon: Compass, ask: "Is each person led the right way?" },
  { name: "Pulse", term: "Psychological safety", icon: HeartPulse, ask: "Do people feel safe to speak up?" },
  { name: "Change plan", term: "Lewin · Kotter · ADKAR", icon: Route, ask: "What do we change, in what order?" },
];

const GUIDE: Record<number, { how: string; done: string }> = {
  1: { how: "Click a red name and keep one manager; give anyone without a manager one.", done: "Everyone has one boss." },
  2: { how: "Click an amber task and hand it to a hire.", done: "Founders are under 50 h." },
  3: { how: "Give every hire a goal, and every Key Result a number and a date.", done: "Every goal is measurable." },
  4: { how: "Click a red name and switch to the recommended style.", done: "Everyone is led the right way." },
  5: { how: "Pass the phone: each hire answers privately.", done: "No score below 3." },
  6: { how: "Do the fixes in order, then copy the plan.", done: "Everyone is on board." },
};

function StepGuide({ view, count, onNext }: { view: number; count: number; onNext: () => void }) {
  const g = GUIDE[view];
  if (!g) return null;
  return count > 0 ? (
    <div className="mb-4 flex items-center gap-3 rounded-[14px] bg-badsoft px-4 py-2.5 text-[length:calc(14px*var(--fs))] text-bad">
      <span className="num text-[length:calc(18px*var(--fs))] font-semibold">{count}</span>
      <span className="font-medium">to fix · {g.how}</span>
    </div>
  ) : (
    <button
      type="button"
      onClick={onNext}
      className="mb-4 flex w-full items-center gap-2 rounded-[14px] bg-goodsoft px-4 py-2.5 text-left text-[length:calc(14px*var(--fs))] font-medium text-good"
    >
      ✓ {g.done} {view < 6 && <span className="underline underline-offset-2">Next step →</span>}
    </button>
  );
}

export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect width="24" height="24" rx="7" fill="rgb(var(--key))" />
      <circle cx="7" cy="16.5" r="2" fill="rgb(var(--keyfg))" opacity=".4" />
      <circle cx="12" cy="12.5" r="2.4" fill="rgb(var(--keyfg))" opacity=".7" />
      <circle cx="17.2" cy="7.6" r="2.9" fill="rgb(var(--accent))" />
    </svg>
  );
}

type Look = { dark: boolean; fs: number; theme: string };
const LOOK_KEY = "outgrow-appearance";
const SIZES = [
  { fs: 0.9, label: "A−", name: "Smaller text" },
  { fs: 1, label: "A", name: "Default text" },
  { fs: 1.2, label: "A+", name: "Larger text" },
];
const THEMES = [
  { id: "default", name: "Default", sw: ["#f4f4f4", "#161616", "#256eeb"] },
  { id: "warm", name: "Warm Yellow", sw: ["#faf4e0", "#261e08", "#b07600"] },
  { id: "blue", name: "Soft Blue", sw: ["#eaf2fc", "#101e36", "#2c68d0"] },
  { id: "hc", name: "High Contrast", sw: ["#000000", "#ffffff", "#ffde00"] },
];

// Display preferences only: never touches team data.
function useAppearance() {
  const [look, setLook] = useState<Look>({ dark: true, fs: 1, theme: "default" });
  useEffect(() => {
    const d = document.documentElement;
    setLook({
      dark: d.classList.contains("dark"),
      fs: Number(getComputedStyle(d).getPropertyValue("--fs")) || 1,
      theme: d.getAttribute("data-theme") || "default",
    });
  }, []);
  const apply = (next: Look) => {
    const d = document.documentElement;
    d.classList.toggle("dark", next.dark);
    d.style.setProperty("--fs", String(next.fs));
    if (next.theme === "default") d.removeAttribute("data-theme");
    else d.setAttribute("data-theme", next.theme);
    try {
      localStorage.setItem("outgrow-theme", next.dark ? "dark" : "light");
      localStorage.setItem(LOOK_KEY, JSON.stringify({ fs: next.fs, theme: next.theme }));
    } catch {}
    setLook(next);
  };
  return { look, update: (patch: Partial<Look>) => apply({ ...look, ...patch }), reset: () => apply({ dark: true, fs: 1, theme: "default" }) };
}

const iconBtn = "flex h-9 min-w-9 items-center justify-center rounded-[10px] border border-line bg-surface px-2 text-muted hover:text-fg";

function ThemeToggle({ dark, onFlip }: { dark: boolean; onFlip: () => void }) {
  return (
    <button type="button" onClick={onFlip} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className={iconBtn}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

function AppearanceMenu({ a }: { a: ReturnType<typeof useAppearance> }) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(60);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const { look } = a;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Appearance"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          setTop(e.currentTarget.getBoundingClientRect().bottom + 8);
          setOpen(!open);
        }}
        className={`${iconBtn} gap-1.5 font-semibold text-fg`}
      >
        <span className="text-[length:calc(14px*var(--fs))]">Aa</span>
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Appearance"
          // Phones: the button isn't at the screen edge, so pin the menu to the screen instead of the button.
          style={{ "--menu-top": `${top}px` } as React.CSSProperties}
          className="fixed inset-x-3 top-[var(--menu-top)] z-40 max-h-[calc(100svh-var(--menu-top)-12px)] overflow-y-auto rounded-[16px] border border-line bg-surface p-4 shadow-frame sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:max-h-none sm:w-[300px]"
        >
          <p className="mb-2 text-[length:calc(12px*var(--fs))] font-semibold text-muted">Text size</p>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Text size">
            {SIZES.map((x, i) => (
              <button
                key={x.label}
                type="button"
                role="radio"
                aria-checked={look.fs === x.fs}
                aria-label={x.name}
                onClick={() => a.update({ fs: x.fs })}
                className={`h-11 rounded-[10px] font-semibold ring-1 ${look.fs === x.fs ? "bg-key text-keyfg ring-key" : "bg-surface2 text-fg ring-line"}`}
                style={{ fontSize: `calc(${13 + i * 3}px * var(--fs))` }}
              >
                {x.label}
              </button>
            ))}
          </div>
          <p className="mb-2 mt-4 text-[length:calc(12px*var(--fs))] font-semibold text-muted">Colours</p>
          <div className="space-y-1.5" role="radiogroup" aria-label="Colours">
            {THEMES.map((x) => {
              const on = look.theme === x.id;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => a.update({ theme: x.id })}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[length:calc(14px*var(--fs))] font-medium ${on ? "bg-surface2 ring-2 ring-accent" : "ring-1 ring-line hover:bg-surface2"}`}
                >
                  <span className="flex shrink-0 overflow-hidden rounded-[6px] ring-1 ring-line" aria-hidden>
                    {x.sw.map((c) => (
                      <span key={c} className="h-6 w-3" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="flex-1">{x.name}</span>
                  {on && <Check size={16} className="text-accentfg" aria-hidden />}
                </button>
              );
            })}
          </div>
          {look.theme === "hc" && <p className="mt-2 text-[length:calc(12px*var(--fs))] text-muted">High Contrast is always black.</p>}
          <button
            type="button"
            onClick={a.reset}
            className="mt-4 w-full rounded-[10px] py-2 text-[length:calc(13px*var(--fs))] font-medium text-muted underline underline-offset-2 hover:text-fg"
          >
            Reset appearance
          </button>
        </div>
      )}
    </div>
  );
}

export default function Outgrow() {
  const [team, setTeam] = useState<Team>(exampleTeam);
  const [view, setView] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [simple, setSimple] = useState(false);
  const look = useAppearance();

  useEffect(() => {
    try {
      localStorage.removeItem("outgrow-v4");
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        // Fill in any missing parts so old or damaged saved data can't crash the app.
        if (Array.isArray(saved?.team?.people)) setTeam({ ...blankTeam(), ...saved.team });
        if (typeof saved?.view === "number") setView(Math.max(0, Math.min(6, Math.round(saved.view))));
        if (typeof saved?.simple === "boolean") setSimple(saved.simple);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) sessionStorage.setItem(KEY, JSON.stringify({ team, view, simple }));
  }, [team, view, simple, loaded]);

  // Phone step menu scrolls sideways: keep the current step's tab in view.
  const mobileNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = mobileNav.current;
    const btn = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !btn) return;
    nav.scrollTo({ left: btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [view]);

  const goView = (v: number) => {
    setView(Math.max(0, Math.min(6, v)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const set = (fn: (t: Team) => Team) => setTeam((t) => fn(t));
  const props = { t: team, set, go: (s: number) => goView(s + 1), simple };
  const signals = health(team);
  const countFor = (v: number) => signals.find((s) => s.view === v)?.count ?? 0;

  const loadExample = () => {
    setTeam(exampleTeam());
    goView(0);
  };
  const newTeam = () => {
    if (confirm("Start a new team? This replaces the current data on this device.")) {
      setTeam(blankTeam());
      goView(1);
    }
  };

  const V = VIEWS[view];

  const viewToggle = (
    <button
      type="button"
      onClick={() => setSimple(!simple)}
      aria-pressed={simple}
      className={`flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[length:calc(13px*var(--fs))] font-semibold ${simple ? "border border-line bg-surface text-fg" : "bg-key text-keyfg"}`}
    >
      {simple ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
      {simple ? "Full view" : "Simplify"}
    </button>
  );

  // The tree keeps the same shape in both views, so switching never remounts a step (selection and drafts survive).
  return (
    <div className={`min-h-screen ${simple ? "simple" : "lg:p-3"}`}>
      <div className={simple ? "" : "lg:flex lg:min-h-[calc(100vh-24px)] lg:rounded-[26px] lg:bg-bg lg:shadow-frame"}>
        {/* Sidebar (full view, desktop) */}
        <aside className={`sticky top-3 h-[calc(100vh-24px)] w-[252px] shrink-0 flex-col px-3 py-4 ${simple ? "hidden" : "hidden lg:flex"}`}>
          <Link href="/" className="flex items-center gap-2 px-2 py-1" title="About Outgrow">
            <Logo />
            <span className="text-[length:calc(16px*var(--fs))] font-semibold tracking-[-0.02em]">{APP.name}</span>
          </Link>
          <nav aria-label="Sections" className="mt-4 space-y-0.5">
            {VIEWS.map((v, i) => {
              const active = i === view;
              const c = i ? countFor(i) : 0;
              const Icon = v.icon;
              return (
                <button
                  key={v.name}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => goView(i)}
                  className={`flex min-h-10 w-full items-center gap-3 rounded-[12px] px-3 py-1.5 text-left text-[length:calc(14px*var(--fs))] transition ${
                    active ? "bg-surface font-medium text-fg shadow-pop" : "text-muted hover:bg-surface/60 hover:text-fg"
                  }`}
                >
                  <Icon size={17} strokeWidth={1.8} className={active ? "text-accentfg" : ""} />
                  <span className="flex-1">{v.name}</span>
                  {i > 0 && <span className={`num text-[length:calc(12px*var(--fs))] ${c ? "font-semibold text-bad" : "text-faint"}`}>{c || "✓"}</span>}
                </button>
              );
            })}
          </nav>
          <div className="mt-auto space-y-3">
            <div className="flex gap-1.5">
              <Button variant="ghost" className="!h-8 flex-1 !text-[length:calc(12px*var(--fs))]" onClick={loadExample}>
                Load example
              </Button>
              <Button variant="ghost" className="!h-8 flex-1 !text-[length:calc(12px*var(--fs))]" onClick={newTeam}>
                New team
              </Button>
            </div>
            <p className="px-1 text-[length:calc(11px*var(--fs))] leading-snug text-faint">{APP.footer}</p>
          </div>
        </aside>

        {/* Main panel */}
        <main className={`min-w-0 flex-1 ${simple ? "" : "lg:my-2 lg:mr-2 lg:rounded-[22px] lg:border lg:border-line lg:bg-surface"}`}>
          {/* Top bar: same spot in both views */}
          <div className={`sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md ${simple ? "" : "lg:rounded-t-[22px] lg:bg-surface/90"}`}>
            <div className={`mx-auto flex flex-wrap items-center gap-2 px-4 py-2.5 sm:flex-nowrap sm:px-6 ${simple ? "max-w-[760px]" : "lg:px-7"}`}>
              <div className={`flex items-center gap-2 ${simple ? "" : "lg:hidden"}`}>
                <Logo />
                <span className={`text-[length:calc(15px*var(--fs))] font-semibold tracking-[-0.02em] ${simple ? "hidden sm:inline" : "hidden min-[360px]:inline"}`}>{APP.name}</span>
              </div>
              {simple && (
                <label className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
                  <span className="sr-only">Section</span>
                  <select
                    value={view}
                    onChange={(e) => goView(Number(e.target.value))}
                    className="h-10 w-full cursor-pointer sm:max-w-[280px] rounded-[10px] border border-line bg-surface px-2.5 text-[length:calc(14px*var(--fs))] font-medium text-fg"
                  >
                    {VIEWS.map((v, i) => (
                      <option key={v.name} value={i}>
                        {i ? `${i}. ` : ""}
                        {v.name}
                        {i && countFor(i) ? ` (${countFor(i)} to fix)` : ""}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="ml-auto flex shrink-0 items-center gap-1.5">
                <AppearanceMenu a={look} />
                <ThemeToggle dark={look.look.dark} onFlip={() => look.update({ dark: !look.look.dark })} />
                {viewToggle}
              </div>
            </div>
            {/* Mobile section pills (full view) */}
            <nav
              ref={mobileNav}
              aria-label="Sections"
              className={`gap-1.5 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] ${simple ? "hidden" : "flex lg:hidden"}`}
            >
              {VIEWS.map((v, i) => {
                const active = i === view;
                const c = i ? countFor(i) : 0;
                const Icon = v.icon;
                return (
                  <button
                    key={v.name}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => goView(i)}
                    className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[length:calc(12px*var(--fs))] font-medium ${
                      active ? "bg-key text-keyfg" : "border border-line bg-surface text-muted"
                    }`}
                  >
                    <Icon size={13} />
                    {v.name}
                    {c > 0 && <span className={`num text-[length:calc(11px*var(--fs))] ${active ? "" : "text-bad"}`}>{c}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className={`mx-auto px-4 pb-16 pt-5 sm:px-6 ${simple ? "max-w-[760px]" : "max-w-[1180px] lg:px-7 lg:pt-6"}`}>
            {view > 0 && (
              <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[length:calc(12px*var(--fs))] font-medium text-faint">
                    Step {view} of 6 · <span className="text-accentfg">{V.term}</span>
                  </p>
                  <h1 className="mt-1 text-[length:calc(26px*var(--fs))] font-semibold tracking-[-0.03em] sm:text-[length:calc(28px*var(--fs))]">{V.ask}</h1>
                </div>
                <div className={`shrink-0 gap-2 ${simple ? "hidden" : "flex"}`}>
                  <Button variant="ghost" onClick={() => goView(view - 1)}>
                    <span aria-hidden>←</span>
                    <span className="sr-only">Previous step</span>
                  </Button>
                  {view < 6 && <Button onClick={() => goView(view + 1)}>Next →</Button>}
                </div>
              </header>
            )}
            {view > 0 && <StepGuide view={view} count={countFor(view)} onNext={() => goView(view + 1)} />}
            <div key={view} className="rise space-y-4">
              {view === 0 && <Overview t={team} go={goView} signals={signals} simple={simple} />}
              {view === 1 && <TeamStep {...props} />}
              {view === 2 && <StructureStep {...props} />}
              {view === 3 && <RolesStep {...props} />}
              {view === 4 && <LeadershipStep {...props} />}
              {view === 5 && <PulseStep {...props} />}
              {view === 6 && <ChangeStep {...props} />}
            </div>
            {/* Phones, full view: steps are long, so repeat Back / Next at the bottom. */}
            {!simple && view > 0 && (
              <div className="mt-6 flex gap-2 lg:hidden">
                <Button variant="ghost" className="!h-11 flex-1" onClick={() => goView(view - 1)}>
                  ← {VIEWS[view - 1].name}
                </Button>
                {view < 6 && (
                  <Button className="!h-11 flex-1" onClick={() => goView(view + 1)}>
                    {VIEWS[view + 1].name} →
                  </Button>
                )}
              </div>
            )}
            {simple && view > 0 && view < 6 && (
              <Button variant="ghost" className="mt-6 w-full" onClick={() => goView(view + 1)}>
                Next: {VIEWS[view + 1].name} →
              </Button>
            )}
            <div className={`mt-10 space-y-3 ${simple ? "hidden" : "lg:hidden"}`}>
              <div className="flex justify-center gap-2">
                <Button variant="ghost" onClick={loadExample}>
                  Load example
                </Button>
                <Button variant="ghost" onClick={newTeam}>
                  New team
                </Button>
              </div>
              <p className="text-center text-[length:calc(11px*var(--fs))] text-faint">{APP.footer}</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
