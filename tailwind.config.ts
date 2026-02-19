import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        "neon-blue": "rgb(var(--neon-blue) / <alpha-value>)",
        "neon-orange": "rgb(var(--neon-orange) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "glow-blue": "0 0 15px rgb(var(--neon-blue) / 0.35), 0 0 30px rgb(var(--neon-blue) / 0.15)",
        "glow-orange": "0 0 15px rgb(var(--neon-orange) / 0.35), 0 0 30px rgb(var(--neon-orange) / 0.15)",
        "glow-blue-lg": "0 0 25px rgb(var(--neon-blue) / 0.5), 0 0 50px rgb(var(--neon-blue) / 0.2)",
      },
      dropShadow: {
        "glow-blue": ["0 0 8px rgb(var(--neon-blue) / 0.6)", "0 0 20px rgb(var(--neon-blue) / 0.3)"],
        "glow-orange": ["0 0 8px rgb(var(--neon-orange) / 0.6)", "0 0 20px rgb(var(--neon-orange) / 0.3)"],
      },
      animation: {
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [
    plugin(function ({ addUtilities }) {
      addUtilities({
        ".text-glow-blue": {
          "text-shadow": "0 0 8px rgb(var(--neon-blue) / 0.6), 0 0 20px rgb(var(--neon-blue) / 0.3)",
        },
        ".text-glow-orange": {
          "text-shadow": "0 0 8px rgb(var(--neon-orange) / 0.6), 0 0 20px rgb(var(--neon-orange) / 0.3)",
        },
        ".border-glow-blue": {
          "box-shadow": "inset 0 0 8px rgb(var(--neon-blue) / 0.15), 0 0 15px rgb(var(--neon-blue) / 0.2)",
        },
        ".border-glow-orange": {
          "box-shadow": "inset 0 0 8px rgb(var(--neon-orange) / 0.15), 0 0 15px rgb(var(--neon-orange) / 0.2)",
        },
      });
    }),
  ],
};

export default config;
