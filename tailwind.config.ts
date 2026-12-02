import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Design tokens: values live as CSS variables in src/app/globals.css.
      colors: {
        brand: {
          DEFAULT: "var(--color-brand)",
          end: "var(--color-brand-end)",
          hover: "var(--color-brand-hover)",
        },
        ink: "var(--color-ink)",
        mute: "var(--color-mute)",
        line: "var(--color-line)",
        soft: "var(--color-soft)",
        surface: "var(--color-surface)",
      },
      fontFamily: {
        sans: ["var(--font-figtree)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        control: "var(--radius-control)",
        card: "var(--radius-card)",
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(90deg, var(--color-brand), var(--color-brand-end))",
      },
    },
  },
  plugins: [],
} satisfies Config;
