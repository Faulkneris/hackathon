"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* ---------- Surfaces ---------- */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[18px] border border-line bg-surface p-4 sm:p-5 ${className}`}>{children}</section>;
}

export function CardHead({ title, meta, right }: { title: ReactNode; meta?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <p className="min-w-0 text-[length:calc(15px*var(--fs))] font-semibold tracking-[-0.01em]">
        {title}
        {meta !== undefined && <span className="block text-[length:calc(13px*var(--fs))] font-normal text-faint sm:ml-2 sm:inline">{meta}</span>}
      </p>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

// Kept for older call sites
export function H2({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="text-[length:calc(15px*var(--fs))] font-semibold tracking-[-0.01em]">{children}</h2>
      {sub && <p className="mt-0.5 text-[length:calc(13px*var(--fs))] leading-snug text-muted">{sub}</p>}
    </div>
  );
}

/* ---------- Controls ---------- */

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "tint" | "danger";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-key text-keyfg hover:opacity-90 disabled:opacity-40",
    ghost: "border border-line bg-surface text-fg hover:bg-surface2 disabled:opacity-40",
    tint: "bg-accentsoft text-accentfg hover:brightness-95 dark:hover:brightness-125",
    danger: "border border-line bg-surface text-bad hover:bg-badsoft",
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`btn inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[11px] px-3.5 py-1.5 text-center leading-tight text-[length:calc(13px*var(--fs))] font-medium transition active:translate-y-px ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[length:calc(12px*var(--fs))] font-medium text-muted">{children}</span>;
}

export const inputCls =
  "field h-9 w-full rounded-[10px] border border-line bg-surface2 px-3 text-[length:calc(14px*var(--fs))] text-fg outline-none transition placeholder:text-faint focus:border-accent focus:bg-surface focus:ring-4 focus:ring-accent/15";

export function Text({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
}: {
  label?: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      {label && <Label>{label}</Label>}
      <input type={type} className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      {label && <Label>{label}</Label>}
      <select className={`${inputCls} cursor-pointer`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className = "",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  className?: string;
}) {
  return (
    <div className={`flex gap-0.5 rounded-[12px] bg-surface2 p-[3px] ring-1 ring-line ${className}`}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] px-3 text-[length:calc(13px*var(--fs))] font-medium transition ${
            value === o.value ? "bg-surface text-fg shadow-pop" : "text-muted hover:text-fg"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Status ---------- */

type Tone = "bad" | "warn" | "good" | "accent" | "neutral";
const toneCls: Record<Tone, string> = {
  bad: "bg-badsoft text-bad",
  warn: "bg-warnsoft text-warn",
  good: "bg-goodsoft text-good",
  accent: "bg-accentsoft text-accentfg",
  neutral: "bg-surface2 text-muted ring-1 ring-line",
};
const dotCls: Record<Tone, string> = { bad: "bg-bad", warn: "bg-warn", good: "bg-good", accent: "bg-accent", neutral: "bg-faint" };

export function Pill({ children, tone = "neutral", dot = true }: { children: ReactNode; tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[length:calc(12px*var(--fs))] font-medium ${toneCls[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotCls[tone]}`} />}
      {children}
    </span>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone | "ink" | "brand" }) {
  const t: Tone = tone === "ink" ? "neutral" : tone === "brand" ? "accent" : tone;
  return (
    <span className={`inline-flex h-5 items-center whitespace-nowrap rounded-md px-1.5 text-[length:calc(11px*var(--fs))] font-medium ${toneCls[t]}`}>
      {children}
    </span>
  );
}

export function Warn({ title, children, tone = "amber" }: { title: string; children?: ReactNode; tone?: "amber" | "rose" | "green" | "brand" }) {
  const t: Tone = { amber: "warn", rose: "bad", green: "good", brand: "accent" }[tone] as Tone;
  return (
    <div className="flex gap-2.5 rounded-xl bg-surface2 px-3 py-2.5 text-[length:calc(13px*var(--fs))] ring-1 ring-line">
      <span className={`mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full ${dotCls[t]}`} />
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {children && <div className="mt-0.5 leading-snug text-muted">{children}</div>}
      </div>
    </div>
  );
}

export function Bar({ value, max, tone = "accent", mark }: { value: number; max: number; tone?: Tone; mark?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="relative h-2 w-full rounded-full bg-surface2 ring-1 ring-line">
      <div className={`h-full rounded-full ${dotCls[tone]}`} style={{ width: `${pct}%` }} />
      {mark !== undefined && <span className="absolute -top-1 h-4 w-px bg-fg/40" style={{ left: `${(mark / max) * 100}%` }} />}
    </div>
  );
}

export function Spark({ values, hi, tone = "accent" }: { values: number[]; hi?: number; tone?: Tone }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-9 items-end gap-[3px]">
      {values.map((v, i) => (
        <span
          key={i}
          className={`w-[4px] rounded-full ${i === hi || (hi === undefined && v === max) ? dotCls[tone] : "bg-line"}`}
          style={{ height: `${Math.max(12, (v / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}

/* ---------- People ---------- */

const AV = [
  ["#FBD9C9", "#8A3B1A"],
  ["#D3E4FD", "#1F4E8C"],
  ["#D7F0DC", "#22663A"],
  ["#EBDDFB", "#5B2E91"],
  ["#FBEAB8", "#7A5A00"],
  ["#FAD3DC", "#8C2342"],
  ["#D4EEF0", "#1D5E66"],
  ["#E3E0FB", "#3F3896"],
];
export function Avatar({ name, size = 28, ring }: { name: string; size?: number; ring?: "bad" | "brand" | "warn" }) {
  const i = [...(name || "?")].reduce((s, c) => s + c.charCodeAt(0), 0) % AV.length;
  const ringCls =
    ring === "bad"
      ? "ring-2 ring-bad ring-offset-2 ring-offset-surface"
      : ring === "warn"
        ? "ring-2 ring-warn ring-offset-2 ring-offset-surface"
        : ring === "brand"
          ? "ring-2 ring-accent ring-offset-2 ring-offset-surface"
          : "";
  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${ringCls}`}
      style={{ width: size, height: size, background: AV[i][0], color: AV[i][1], fontSize: Math.round(size * 0.4) }}
    >
      {(name || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AvatarStack({ names, size = 22 }: { names: string[]; size?: number }) {
  return (
    <span className="flex -space-x-1.5">
      {names.map((n, i) => (
        <span key={i} className="rounded-full ring-2 ring-surface">
          <Avatar name={n} size={size} />
        </span>
      ))}
    </span>
  );
}

export function Person({ name, sub, size = 28, ring }: { name: string; sub?: string; size?: number; ring?: "bad" | "brand" | "warn" }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar name={name} size={size} ring={ring} />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[length:calc(14px*var(--fs))] font-medium">{name || "(no name)"}</span>
        {sub && <span className="block truncate text-[length:calc(12px*var(--fs))] text-faint">{sub}</span>}
      </span>
    </span>
  );
}

/* ---------- Table + selection ---------- */

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <th className={`px-3 pb-2 pt-1 text-left text-[length:calc(12px*var(--fs))] font-medium text-faint ${className}`}>{children}</th>;
}
export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`border-t border-line px-3 py-2.5 align-middle text-[length:calc(13px*var(--fs))] ${className}`}>{children}</td>;
}
export function rowCls(active: boolean) {
  return `cursor-pointer transition-colors ${active ? "bg-accentsoft/60" : "hover:bg-surface2"}`;
}

// `focus` changes when the user picks something to edit. Below xl the side panel sits under
// the main content, so we scroll it into view; otherwise the click looks like it did nothing.
export function Split({ main, side, focus, simple }: { main: ReactNode; side: ReactNode; focus?: string | null; simple?: boolean }) {
  const sideRef = useRef<HTMLDivElement>(null);
  const prev = useRef(focus);
  useEffect(() => {
    if (focus === prev.current) return;
    prev.current = focus;
    if (!focus || (!simple && window.matchMedia("(min-width: 1280px)").matches)) return;
    const el = sideRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight - 80) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus]);
  return (
    // minmax(0,1fr): without it the single column grows to its widest child and phones scroll sideways.
    <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-4 ${simple ? "" : "xl:grid-cols-[minmax(0,1fr)_340px]"}`}>
      <div className="min-w-0 space-y-4">{main}</div>
      <div ref={sideRef} className={`min-w-0 scroll-mt-28 space-y-4 ${simple ? "" : "xl:sticky xl:top-20"}`}>
        {side}
      </div>
    </div>
  );
}

// Simplify view: optional things live behind one "Show details" toggle.
export function Details({ children, label = "details" }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-line px-4 text-[length:calc(14px*var(--fs))] font-medium text-muted hover:text-fg"
      >
        {open ? `Hide ${label}` : `Show ${label}`} <span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      {open && <div className="mt-4 space-y-4">{children}</div>}
    </div>
  );
}

// Kept as a no-op: Split scrolls to the editor itself when `focus` changes.
export function focusDetail() {}

/* ---------- Misc ---------- */

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? "Copied ✓" : label}
    </Button>
  );
}

export function NextBack({ go, step, nextLabel }: { go: (s: number) => void; step: number; nextLabel?: string }) {
  return (
    <div className="flex justify-between gap-2 pt-1">
      <Button variant="ghost" onClick={() => go(step - 1)}>
        ← Back
      </Button>
      {nextLabel && <Button onClick={() => go(step + 1)}>Next: {nextLabel} →</Button>}
    </div>
  );
}
