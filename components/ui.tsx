"use client";

import type { ReactNode } from "react";
import type { Decision } from "@/lib/types";

export interface StepProps {
  d: Decision;
  set: (fn: (d: Decision) => Decision) => void;
  go: (step: number) => void;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>{children}</section>;
}

export function H2({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="text-lg font-semibold text-slate-900">{children}</h2>
      {sub && <p className="text-sm text-slate-500">{sub}</p>}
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
    primary: "bg-brand-600 text-white hover:bg-brand-700 disabled:bg-slate-300",
    ghost: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:text-slate-300",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">{children}</span>;
}

export const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

export function Text({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label?: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      {label && <Label>{label}</Label>}
      <input type={type} className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Area({
  label,
  value,
  onChange,
  placeholder,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      {label && <Label>{label}</Label>}
      <textarea rows={3} className={inputCls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Choice<T extends string | boolean>({
  value,
  options,
  onChange,
}: {
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${
            value === o.value ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-300 bg-white text-slate-600"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Alert({
  tone = "amber",
  title,
  children,
}: {
  tone?: "amber" | "rose" | "blue" | "green";
  title: ReactNode;
  children?: ReactNode;
}) {
  const t = {
    amber: "border-amber-300 bg-amber-50 text-amber-900",
    rose: "border-rose-300 bg-rose-50 text-rose-900",
    blue: "border-brand-100 bg-brand-50 text-brand-700",
    green: "border-emerald-300 bg-emerald-50 text-emerald-900",
  }[tone];
  return (
    <div className={`rounded-xl border p-3 text-sm ${t}`}>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1">{children}</div>}
    </div>
  );
}

export function Nav({ back, next, nextLabel = "Continue", nextDisabled }: {
  back?: () => void;
  next?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
}) {
  return (
    <div className="flex gap-3 pt-2">
      {back && (
        <Button variant="ghost" onClick={back} className="flex-1">
          Back
        </Button>
      )}
      {next && (
        <Button onClick={next} disabled={nextDisabled} className="flex-[2]">
          {nextLabel}
        </Button>
      )}
    </div>
  );
}

export function CopyButton({ text, label = "Copy for group chat" }: { text: string; label?: string }) {
  return (
    <Button
      variant="ghost"
      className="w-full"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          alert("Copied. Paste it in your group chat.");
        } catch {
          prompt("Copy this text:", text);
        }
      }}
    >
      {label}
    </Button>
  );
}
