import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-newsreader)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        night: "#0d0e0d",
        midnight: "#1f231f",
        forest: "#3a4b09",
        volt: "#99ff4b",
        mint: "#dcf8da",
        sage: "#deedda",
        stone20: "#f9f8f3",
        stone60: "#dfddcf",
        borderGrey: "#ecebe7",
        inkMuted: "#5e625e",
      },
    },
  },
  plugins: [],
};

export default config;
