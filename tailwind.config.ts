import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        muted: "var(--muted)",
        paper: "var(--paper)",
        panel: "var(--panel)",
        rule: "var(--rule)",
        accent: "var(--accent)",
      },
      boxShadow: {
        card: "0 12px 32px rgba(23, 45, 37, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
