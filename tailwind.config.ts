import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        bg: v("bg"),
        surface: v("surface"),
        surface2: v("surface2"),
        line: v("line"),
        fg: v("fg"),
        muted: v("muted"),
        faint: v("faint"),
        accent: v("accent"),
        accentsoft: v("accentsoft"),
        accentfg: v("accentfg"),
        bad: v("bad"),
        badsoft: v("badsoft"),
        warn: v("warn"),
        warnsoft: v("warnsoft"),
        good: v("good"),
        goodsoft: v("goodsoft"),
        key: v("key"),
        keyfg: v("keyfg"),
      },
      boxShadow: {
        card: "0 1px 2px rgb(var(--shadow) / 0.05), 0 8px 24px -12px rgb(var(--shadow) / 0.10)",
        frame: "0 0 0 1px rgb(var(--line)), 0 30px 80px -30px rgb(var(--shadow) / 0.35)",
        pop: "0 0 0 1px rgb(var(--line)), 0 1px 2px rgb(var(--shadow) / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
