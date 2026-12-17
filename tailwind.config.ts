import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#102C50",
          50: "#EEF3F9",
          100: "#D5E1EF",
          700: "#173C6B",
          800: "#102C50",
          900: "#0B1F3A",
        },
        enlight: {
          blue: "#07549E",
          "blue-hover": "#064583",
          gold: "#F5C518",
          "gold-soft": "#FEF9E2",
        },
        surface: {
          soft: "#F5F7FA",
          white: "#FFFFFF",
          border: "#E2E8F0",
        },
        ink: {
          primary: "#172333",
          secondary: "#64748B",
          muted: "#94A3B8",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-manrope)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
