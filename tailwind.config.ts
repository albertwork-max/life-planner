import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: "rgb(var(--c-cream) / <alpha-value>)", 100: "rgb(var(--c-cream-100) / <alpha-value>)", 200: "rgb(var(--c-cream-200) / <alpha-value>)" },
        ink: { DEFAULT: "rgb(var(--c-ink) / <alpha-value>)", soft: "rgb(var(--c-ink-soft) / <alpha-value>)", mute: "rgb(var(--c-ink-mute) / <alpha-value>)" },
        sage: {
          50: "rgb(var(--c-sage-50) / <alpha-value>)", 100: "rgb(var(--c-sage-100) / <alpha-value>)", 200: "rgb(var(--c-sage-200) / <alpha-value>)", 300: "rgb(var(--c-sage-300) / <alpha-value>)", 400: "rgb(var(--c-sage-400) / <alpha-value>)", 500: "rgb(var(--c-sage-500) / <alpha-value>)", 600: "rgb(var(--c-sage-600) / <alpha-value>)",
        },
        clay: { 100: "rgb(var(--c-clay-100) / <alpha-value>)", 500: "rgb(var(--c-clay-500) / <alpha-value>)" },
        sand: { 100: "rgb(var(--c-sand-100) / <alpha-value>)", 500: "rgb(var(--c-sand-500) / <alpha-value>)" },
        surface: "rgb(var(--c-surface) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
      keyframes: {
        "section-in": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      animation: { "section-in": "section-in 200ms ease-out" },
      boxShadow: {
        card: "0 1px 2px rgba(43,47,44,0.04), 0 8px 24px -12px rgba(43,47,44,0.10)",
      },
    },
  },
  plugins: [],
};
export default config;
