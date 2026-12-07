import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#eef4ff", 100: "#dbe7ff", 500: "#3b5bdb", 600: "#2f4ac0", 700: "#263c9c" },
      },
    },
  },
  plugins: [],
};

export default config;
