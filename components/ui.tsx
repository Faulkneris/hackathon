"use client";

import { useState, type ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-white p-4 shadow-card sm:p-5 ${className}`}>{children}</section>;
}

export function H2({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink-900">{children}</h2>
      {sub && <p className="mt-0.5 text-[13px] leading-snug text-ink-500">{sub}</p>}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    primary: "bg-ink-900 text-white shadow-key hover:bg-ink-700 disabled:bg-ink-300 disabled:shadow-none",
    ghost: "bg-white text-ink-900 shadow-keylight hover:bg-ink-50 disabled:text-ink-300",
    danger: "bg-white text-bad-600 shadow-keylight hover:bg-bad-50",
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-medium transition-colors active:translate-y-px ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-[12px] font-medium text-ink-500">{children}</span>;
}

export const inputCls =
  "h-9 w-full rounded-[10px] bg-white px-3 text-[14px] text-ink-900 shadow-keylight outline-none transition-shadow placeholder:text-ink-300 focus:shadow-[0_0_0_1px_#13884F,0_0_0_4px_rgba(31,164,99,0.15)]";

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
      <select className={`${inputCls} appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-8`} style={{ backgroundImage: CHEVRON }} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5' stroke='%238A8F99' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex gap-0.5 rounded-[11px] bg-ink-100 p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`h-8 flex-1 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
            value === o.value ? "bg-white text-ink-900 shadow-keylight" : "text-ink-500 hover:text-ink-900"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Warn({ title, children, tone = "amber" }: { title: string; children?: ReactNode; tone?: "amber" | "rose" | "green" | "brand" }) {
  const t = {
    amber: { box: "bg-warn-50", dot: "bg-warn-500", text: "text-ink-900" },
    rose: { box: "bg-bad-50", dot: "bg-bad-500", text: "text-ink-900" },
    green: { box: "bg-brand-50", dot: "bg-brand-500", text: "text-ink-900" },
    brand: { box: "bg-ink-50", dot: "bg-ink-400", text: "text-ink-900" },
  }[tone];
  return (
    <div className={`flex gap-2.5 rounded-xl px-3 py-2.5 text-[13px] ${t.box} ${t.text}`}>
      <span className={`mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {children && <div className="mt-0.5 leading-snug text-ink-700">{children}</div>}
      </div>
    </div>
  );
}

export function Tag({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "brand" | "bad" | "warn" }) {
  const c = {
    ink: "bg-ink-100 text-ink-700",
    brand: "bg-brand-50 text-brand-700",
    bad: "bg-bad-50 text-bad-700",
    warn: "bg-warn-50 text-warn-700",
  }[tone];
  return <span className={`inline-flex h-5 items-center whitespace-nowrap rounded-md px-1.5 text-[11px] font-medium ${c}`}>{children}</span>;
}

const AV = ["#F2D9C8", "#CFE3F7", "#DCEFD9", "#EEDCF5", "#F7E7B5", "#D6E2E9", "#F4D2D8", "#D9D7F5"];
export function Avatar({ name, size = 28, ring }: { name: string; size?: number; ring?: "bad" | "brand" }) {
  const i = [...(name || "?")].reduce((s, c) => s + c.charCodeAt(0), 0) % AV.length;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-ink-700 ${
        ring === "bad" ? "ring-2 ring-bad-500 ring-offset-2 ring-offset-white" : ring === "brand" ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-white" : ""
      }`}
      style={{ width: size, height: size, background: AV[i], fontSize: size * 0.4 }}
    >
      {(name || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="ghost"
      className="!h-8 !px-3 text-xs"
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
    <div className="flex justify-between gap-2 pt-2">
      <Button variant="ghost" onClick={() => go(step - 1)}>
        ← Back
      </Button>
      {nextLabel && <Button onClick={() => go(step + 1)}>{nextLabel} →</Button>}
    </div>
  );
}
