import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        // One accent (growth green) on cool greys; red only means "breaks".
        brand: { 50: "#ECF8F1", 100: "#D3F0DF", 200: "#A6E0C0", 500: "#1FA463", 600: "#13884F", 700: "#0E6B3E", 900: "#0A3B24" },
        ink: { 900: "#0B0C0E", 700: "#2A2D33", 500: "#5E636E", 400: "#8A8F99", 300: "#B9BDC5", 200: "#E4E5EA", 100: "#F1F1F4", 50: "#F7F7F9" },
        bad: { 50: "#FEF1F1", 100: "#FDDCDC", 500: "#E5484D", 600: "#CE2C31", 700: "#A1191E" },
        warn: { 50: "#FFF7EB", 100: "#FFE9C7", 500: "#F5A524", 700: "#9A5B00" },
      },
      boxShadow: {
        card: "0 0 0 1px rgba(16,18,24,0.06), 0 1px 2px rgba(16,18,24,0.04), 0 4px 16px -8px rgba(16,18,24,0.06)",
        key: "inset 0 1px 0 rgba(255,255,255,0.14), 0 0 0 1px #0B0C0E, 0 1px 2px rgba(0,0,0,0.25)",
        keylight: "0 0 0 1px rgba(16,18,24,0.10), 0 1px 2px rgba(16,18,24,0.06), inset 0 -1px 0 rgba(16,18,24,0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
