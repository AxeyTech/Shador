import type { Config } from "tailwindcss";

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
        background: "var(--background)",
        foreground: "var(--foreground)",
        void: {
          950: "#07050a",
          900: "#0d0a12",
          850: "#14101b",
          800: "#1c1626",
        },
        eclipse: {
          amber: "#ff7a18",
          gold: "#fbbf24",
          coral: "#ff5436",
          violet: "#a855f7",
          iris: "#7c3aed",
          ivory: "#faf7f2",
        },
        crimson: {
          50: "#fff1f2",
          100: "#ffe4e6",
          200: "#fecdd3",
          300: "#fda4af",
          400: "#fb7185",
          500: "#f43f5e",
          600: "#e11d48",
          700: "#be123c",
          800: "#9f1239",
          900: "#881337",
          950: "#4c0519",
        },
        pure: {
          white: "#faf7f2",
          silver: "#e8e3da",
          dim: "#c8c0b4",
        },
      },
    },
  },
  plugins: [],
};

export default config;
