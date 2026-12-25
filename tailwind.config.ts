import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "601px", nav: "1061px" },
    extend: {
      colors: {
        ink: "#0A1113",
        raised: "#111C1F",
        line: "#2A3F44",
        field: "#5F7A7E",
        main: "#8FE0D0",
        warm: "#FFB073",
        text: "#EDF2F0",
        quiet: "#A5B8B8",
        mid: "#4E8F8A",
      },
      fontFamily: { sans: ["var(--font-sans)", "Arial", "sans-serif"] },
      fontSize: {
        title: ["clamp(42px, 5.4vw, 78px)", { lineHeight: "1.05", letterSpacing: "-0.035em", fontWeight: "600" }],
        section: ["clamp(28px, 2.8vw, 40px)", { lineHeight: "1.12", letterSpacing: "-0.025em", fontWeight: "600" }],
        small: ["22px", { lineHeight: "1.25", letterSpacing: "-0.015em", fontWeight: "600" }],
      },
      
    },
  },
  plugins: [],
};

export default config;
