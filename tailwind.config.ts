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
          DEFAULT: "#0C2D6B",
          50: "#EEF4FF",
          100: "#DCE8FF",
          700: "#103B8A",
          800: "#0C2D6B",
          900: "#081E4A",
        },
        royal: {
          DEFAULT: "#1448A6",
          dark: "#0C2D6B",
          hover: "#0F3A8A",
          light: "#EAF1FF",
        },
        oxford: {
          DEFAULT: "#1448A6",
          hover: "#0F3A8A",
        },
        enlight: {
          blue: "#1448A6",
          "blue-hover": "#0F3A8A",
          gold: "#FACC15",
          "gold-deep": "#EAB308",
          "gold-soft": "#FEF9C3",
        },
        surface: {
          soft: "#F4F7FC",
          porcelain: "#F4F7FC",
          ivory: "#F8FAFF",
          white: "#FFFFFF",
          border: "#DCE4F0",
        },
        ink: {
          primary: "#0F1E36",
          secondary: "#475569",
          muted: "#64748B",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        institutional: "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
