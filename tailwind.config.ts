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
          DEFAULT: "#112B46",
          50: "#EEF3F8",
          100: "#D7E2EE",
          700: "#17395C",
          800: "#112B46",
          900: "#0B1D30",
        },
        oxford: {
          DEFAULT: "#214C7A",
          hover: "#193D63",
        },
        enlight: {
          blue: "#214C7A",
          "blue-hover": "#193D63",
          gold: "#E9B825",
          "gold-soft": "#FDF8E6",
        },
        surface: {
          soft: "#F7F8FA",
          porcelain: "#F7F8FA",
          ivory: "#FAF9F5",
          white: "#FFFFFF",
          border: "#E3E7ED",
        },
        ink: {
          primary: "#182637",
          secondary: "#667085",
          muted: "#98A2B3",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-manrope)", "system-ui", "sans-serif"],
        serif: ["var(--font-source-serif)", "Georgia", "serif"],
      },
      maxWidth: {
        institutional: "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
