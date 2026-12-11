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
        sans: ["var(--font-geist)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-newsreader)", "Georgia", "Cambria", "serif"],
        mono: [
          "var(--font-jetbrains-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      colors: {
        canvas: "#FAFAF8",
        card: "#FFFFFF",
        surface: "#F3F2EE",
        line: "#E6E4DD",
        ink: "#141413",
        muted: "#65645F",
        accent: "#1F6B4E",
        amber: {
          ink: "#9A4A10",
          bg: "#FEF8EE",
          line: "#EED7B4",
        },
      },
    },
  },
  plugins: [],
};

export default config;
